const { sequelize, Product, Sale, SaleDetail, InventoryMovement } = require("../models");
const PDFDocument = require("pdfkit");

async function createSale(req, res) {
  const { id_usuario, metodo_pago, recibido, items } = req.body;
  if (!id_usuario || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Datos incompletos para registrar venta" });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const products = [];
      for (const item of items) {
        const product = await Product.findByPk(item.id_producto, { transaction, lock: true });
        if (!product || !product.activo) {
          throw new Error(`Producto ${item.id_producto} no encontrado`);
        }
        if (product.stock < item.cantidad) {
          throw new Error(`Stock insuficiente para producto ${product.nombre}`);
        }
        products.push({ item, product });
      }

      const totalBruto = products.reduce(
        (acc, p) => acc + Number(p.product.precio) * Number(p.item.cantidad),
        0
      );
      const total = Number(totalBruto.toFixed(2));
      const subtotalSinIva = Number((total / 1.16).toFixed(2));
      const impuesto = Number((total - subtotalSinIva).toFixed(2));
      const pagoRecibido = Number(recibido || total);
      const cambio = Number((pagoRecibido - total).toFixed(2));
      if (cambio < 0) {
        throw new Error("Monto recibido insuficiente");
      }

      const sale = await Sale.create(
        { id_usuario, total, impuesto, metodo_pago: metodo_pago || "efectivo", recibido: pagoRecibido, cambio },
        { transaction }
      );

      for (const { item, product } of products) {
        const lineSubtotal = Number((Number(product.precio) * Number(item.cantidad)).toFixed(2));
        await SaleDetail.create(
          {
            id_venta: sale.id_venta,
            id_producto: product.id_producto,
            cantidad: Number(item.cantidad),
            subtotal: lineSubtotal,
          },
          { transaction }
        );

        const nuevoStock = product.stock - Number(item.cantidad);
        await product.update({ stock: nuevoStock }, { transaction });
        await InventoryMovement.create(
          {
            id_producto: product.id_producto,
            tipo: "salida",
            cantidad: Number(item.cantidad),
            motivo: `venta_${sale.id_venta}`,
          },
          { transaction }
        );
      }

      return { sale, total, impuesto, pagoRecibido, cambio };
    });

    return res.status(201).json({
      id_venta: result.sale.id_venta,
      total: result.total,
      impuesto: result.impuesto,
      recibido: result.pagoRecibido,
      cambio: result.cambio,
      fecha: result.sale.fecha,
      ticket: {
        tienda: "Oliver Shop",
        fecha: result.sale.fecha,
        total: result.total,
      },
    });
  } catch (error) {
    console.error("Error al registrar venta:", error.message);
    return res.status(400).json({ message: "No se pudo registrar la venta", error: error.message });
  }
}

async function getDailySales(req, res) {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const sales = await Sale.findAll({
      where: {
        fecha: {
          [require("sequelize").Op.between]: [start, end],
        },
      },
      include: [{ model: SaleDetail, include: [Product] }],
      order: [["fecha", "DESC"]],
    });

    const totalDia = sales.reduce((acc, s) => acc + Number(s.total), 0);
    return res.json({ fecha: start.toISOString().slice(0, 10), total_ventas: totalDia, ventas: sales });
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener reporte diario", error: error.message });
  }
}

async function descargarTicket(req, res) {
  try {
    const saleId = req.params.id;
    const sale = await Sale.findByPk(saleId, {
      include: [{ model: SaleDetail, include: [Product] }]
    });

    if (!sale) {
      return res.status(404).json({ message: "Venta no encontrada" });
    }

    // Ticket width is typically 80mm (~226 points), height dynamic
    const doc = new PDFDocument({ margin: 20, size: [250, 600] });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ticket_${saleId}.pdf`);
    
    doc.pipe(res);

    doc.fontSize(16).text('Tienda de Abarrotes Oliver', { align: 'center' });
    doc.moveDown();
    
    const fecha = new Date(sale.fecha);
    const fechaStr = `${fecha.toLocaleDateString()} ${fecha.toLocaleTimeString()}`;
    
    doc.fontSize(10).text(`Fecha: ${fechaStr}`);
    doc.text(`Ticket #: ${sale.id_venta}`);
    const metodoReal = String(sale.metodo_pago).startsWith('stripe') ? 'Tarjeta' : 'Efectivo';
    doc.text(`Método de Pago: ${metodoReal}`);
    doc.moveDown();
    
    doc.text('--------------------------------------------------');
    doc.text('Cant  Descripción                         Importe');
    doc.text('--------------------------------------------------');
    
    let totalItems = 0;
    if (sale.detalle_venta) {
      sale.detalle_venta.forEach(item => {
        const nombreStr = (item.ventum?.nombre || item.producto?.nombre || item.Product?.nombre || 'Producto');
        const nombre = nombreStr.substring(0, 18).padEnd(18);
        const cant = String(item.cantidad).padStart(2);
        const sub = `$${Number(item.subtotal).toFixed(2)}`.padStart(8);
        
        doc.text(`${cant}    ${nombre}      ${sub}`);
        totalItems += Number(item.cantidad);
      });
    }
    
    doc.text('--------------------------------------------------');
    doc.moveDown();
    
    const subtotalReal = Number(sale.total) - Number(sale.impuesto);
    doc.text(`Subtotal: $${subtotalReal.toFixed(2)}`, { align: 'right' });
    doc.text(`IVA (16%): $${Number(sale.impuesto).toFixed(2)}`, { align: 'right' });
    doc.fontSize(12).text(`Total: $${Number(sale.total).toFixed(2)}`, { align: 'right' });
    
    doc.moveDown(2);
    doc.fontSize(14).text('Gracias por su compra', { align: 'center' });
    
    doc.end();
  } catch (error) {
    console.error("Error al generar ticket PDF:", error.message);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error al generar ticket PDF", error: error.message });
    }
  }
}

module.exports = { createSale, getDailySales, descargarTicket };
