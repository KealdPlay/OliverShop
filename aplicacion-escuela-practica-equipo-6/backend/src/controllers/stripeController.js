const Stripe = require("stripe");
const { sequelize, Product, Sale, SaleDetail, InventoryMovement } = require("../models");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function crearSesion(req, res) {
  try {
    const { items, subtotal, iva, total, descripcion } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "El carrito está vacío" });
    }

    const line_items = items.map((item) => ({
      price_data: {
        currency: "mxn",
        product_data: {
          name: item.nombre,
        },
        unit_amount: Math.round(item.precio * 100),
      },
      quantity: item.cantidad,
    }));

    // IVA ya está incluido en el precio de los items, no es necesario agregarlo de nuevo como line_item separado.

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL || "http://localhost:4200"}/pago-exitoso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || "http://localhost:4200"}/pago-cancelado`,
      metadata: {
        items_json: JSON.stringify(
          items.map((i) => ({
            id_producto: i.id_producto,
            cantidad: i.cantidad,
            precio: i.precio,
          }))
        ),
        subtotal: String(subtotal),
        iva: String(iva),
        total: String(total),
        descripcion: descripcion || "Venta POS Oliver Shop",
        id_usuario: String(req.user?.id_usuario || 0),
      },
    });

    return res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error("Error al crear sesión de Stripe:", error.message);
    return res.status(500).json({ message: "Error al crear sesión de pago", error: error.message });
  }
}

async function webhookStripe(req, res) {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    await registrarVentaDesdeSesion(session);
  }

  return res.json({ received: true });
}

async function confirmarPago(req, res) {
  try {
    const { session_id } = req.query;
    if (!session_id) {
      return res.status(400).json({ message: "session_id requerido" });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === "paid") {
      const venta = await registrarVentaDesdeSesion(session);
      return res.json({ 
        message: "Pago confirmado y venta registrada", 
        venta,
        id_venta: venta?.id_venta
      });
    }

    return res.json({ message: "El pago aún no ha sido completado", status: session.payment_status });
  } catch (error) {
    console.error("Error al confirmar pago:", error.message);
    return res.status(500).json({ message: "Error al confirmar pago", error: error.message });
  }
}

async function registrarVentaDesdeSesion(session) {
  const metadata = session.metadata || {};
  const items = JSON.parse(metadata.items_json || "[]");

  // Nothing to register
  if (items.length === 0) return null;

  // Idempotency check BEFORE opening a transaction
  const existingSale = await Sale.findOne({
    where: { metodo_pago: `stripe_${session.id}` },
  });
  if (existingSale) return existingSale;

  // Use managed transaction — Sequelize commits on success, rolls back on throw
  return await sequelize.transaction(async (transaction) => {
    const totalAmount = Number(metadata.total) || Number(session.amount_total) / 100;
    const impuesto = Number(metadata.iva) || 0;

    const sale = await Sale.create(
      {
        id_usuario: Number(metadata.id_usuario) || 1,
        total: totalAmount,
        impuesto,
        metodo_pago: `stripe_${session.id}`,
        recibido: totalAmount,
        cambio: 0,
      },
      { transaction }
    );

    for (const item of items) {
      const product = await Product.findByPk(item.id_producto, { transaction, lock: true });
      if (!product) continue;

      const lineSubtotal = Number((Number(item.precio) * Number(item.cantidad)).toFixed(2));
      await SaleDetail.create(
        {
          id_venta: sale.id_venta,
          id_producto: item.id_producto,
          cantidad: Number(item.cantidad),
          subtotal: lineSubtotal,
        },
        { transaction }
      );

      const nuevoStock = product.stock - Number(item.cantidad);
      await product.update({ stock: nuevoStock }, { transaction });
      await InventoryMovement.create(
        {
          id_producto: item.id_producto,
          tipo: "salida",
          cantidad: Number(item.cantidad),
          motivo: `venta_stripe_${sale.id_venta}`,
        },
        { transaction }
      );
    }

    return sale;
  });
}

module.exports = { crearSesion, webhookStripe, confirmarPago };
