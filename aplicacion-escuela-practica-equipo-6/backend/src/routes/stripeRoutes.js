const express = require("express");
const { crearSesion, webhookStripe, confirmarPago } = require("../controllers/stripeController");
const { auth } = require("../middleware/auth");

const router = express.Router();

// Create Stripe checkout session (requires auth)
router.post("/crear-sesion", auth, crearSesion);

// Confirm payment manually (called by frontend after redirect)
router.get("/confirmar-pago", auth, confirmarPago);

// Stripe webhook (raw body - configured in app.js)
router.post("/webhook", express.raw({ type: "application/json" }), webhookStripe);

module.exports = router;
