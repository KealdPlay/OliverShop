const { Op } = require("sequelize");
const { sequelize, Sale, SaleDetail, Product, CashCut } = require("../models");

function toSqlDateString(d) {
  if (!d) return null;
  const dt = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())} ${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}:${pad(dt.getUTCSeconds())}`;
}

/**
 * Build the summary object for sales after a given start date.
 */
async function buildResumen(fechaApertura) {
  const whereClause = fechaApertura
    ? { fecha: { [Op.gt]: sequelize.literal(`'${toSqlDateString(fechaApertura)}'`) } }
    : {};

  const ventas = await Sale.findAll({
    where: whereClause,
    include: [{ model: SaleDetail, include: [Product] }],
    order: [["fecha", "DESC"]],
  });

  let totalEfectivo = 0;
  let totalTarjeta = 0;
  const productMap = new Map();

  for (const venta of ventas) {
    const t = Number(venta.total);
    if (venta.metodo_pago === "efectivo") {
      totalEfectivo += t;
    } else {
      totalTarjeta += t;
    }

    if (venta.detalle_venta) {
      for (const det of venta.detalle_venta) {
        const pid = det.id_producto;
        const existing = productMap.get(pid);
        if (existing) {
          existing.cantidad += Number(det.cantidad);
          existing.subtotal += Number(det.subtotal);
        } else {
          productMap.set(pid, {
            id_producto: pid,
            nombre: det.ventum?.nombre || det.producto?.nombre || `Producto ${pid}`,
            cantidad: Number(det.cantidad),
            subtotal: Number(det.subtotal),
          });
        }
      }
    }
  }

  // Fix product names from the included relation
  for (const venta of ventas) {
    if (venta.detalle_venta) {
      for (const det of venta.detalle_venta) {
        const p = det.producto || det.Product;
        if (p && productMap.has(det.id_producto)) {
          productMap.get(det.id_producto).nombre = p.nombre;
        }
      }
    }
  }

  const totalGeneral = Number((totalEfectivo + totalTarjeta).toFixed(2));

  return {
    fecha_apertura: fechaApertura || null,
    num_ventas: ventas.length,
    total_efectivo: Number(totalEfectivo.toFixed(2)),
    total_tarjeta: Number(totalTarjeta.toFixed(2)),
    total_general: totalGeneral,
    productos: Array.from(productMap.values()).sort((a, b) => b.cantidad - a.cantidad),
    ventas: ventas.map((v) => ({
      id_venta: v.id_venta,
      fecha: v.fecha,
      metodo_pago: v.metodo_pago,
      total: Number(v.total),
      impuesto: Number(v.impuesto),
    })),
  };
}

async function getResumenTurno(req, res) {
  try {
    // Find the last cash cut to know the start of the current shift
    const ultimoCorte = await CashCut.findOne({
      order: [["fecha_cierre", "DESC"]],
    });

    const fechaApertura = ultimoCorte ? ultimoCorte.fecha_cierre : null;
    const resumen = await buildResumen(fechaApertura);

    return res.json(resumen);
  } catch (error) {
    console.error("Error al obtener resumen de turno:", error.message);
    return res.status(500).json({ message: "Error al obtener resumen", error: error.message });
  }
}



async function realizarCorte(req, res) {
  try {
    const ultimoCorte = await CashCut.findOne({
      order: [["fecha_cierre", "DESC"]],
    });

    const fechaApertura = ultimoCorte ? new Date(ultimoCorte.fecha_cierre) : new Date("2000-01-01T00:00:00Z");
    const resumen = await buildResumen(fechaApertura);

    if (resumen.num_ventas === 0) {
      return res.status(400).json({ message: "No hay ventas en este turno para hacer corte." });
    }

    const corte = await CashCut.create({
      id_usuario: req.user?.id_usuario || 1,
      fecha_apertura: sequelize.literal(`'${toSqlDateString(fechaApertura)}'`),
      fecha_cierre: sequelize.literal("GETDATE()"),
      total_efectivo: resumen.total_efectivo,
      total_tarjeta: resumen.total_tarjeta,
      total_general: resumen.total_general,
      num_ventas: resumen.num_ventas,
    });

    // Reload to get actual DB values (literals aren't reflected in the JS object)
    await corte.reload();

    return res.status(201).json({
      message: "Corte de caja realizado exitosamente",
      corte: {
        id_corte: corte.id_corte,
        fecha_apertura: corte.fecha_apertura,
        fecha_cierre: corte.fecha_cierre,
        total_efectivo: Number(corte.total_efectivo),
        total_tarjeta: Number(corte.total_tarjeta),
        total_general: Number(corte.total_general),
        num_ventas: corte.num_ventas,
      },
    });
  } catch (error) {
    console.error("Error al realizar corte:", error.message);
    return res.status(500).json({ message: "Error al realizar corte de caja", error: error.message });
  }
}

async function getHistorial(req, res) {
  try {
    const cortes = await CashCut.findAll({
      order: [["fecha_cierre", "DESC"]],
      limit: 50,
    });

    return res.json(
      cortes.map((c) => ({
        id_corte: c.id_corte,
        id_usuario: c.id_usuario,
        fecha_apertura: c.fecha_apertura,
        fecha_cierre: c.fecha_cierre,
        total_efectivo: Number(c.total_efectivo),
        total_tarjeta: Number(c.total_tarjeta),
        total_general: Number(c.total_general),
        num_ventas: c.num_ventas,
      }))
    );
  } catch (error) {
    console.error("Error al obtener historial de cortes:", error.message);
    return res.status(500).json({ message: "Error al obtener historial", error: error.message });
  }
}

module.exports = { getResumenTurno, realizarCorte, getHistorial };
