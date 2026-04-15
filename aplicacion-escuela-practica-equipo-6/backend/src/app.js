const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const saleRoutes = require("./routes/saleRoutes");
const stripeRoutes = require("./routes/stripeRoutes");
const cashCutRoutes = require("./routes/cashCutRoutes");

const app = express();

app.use(cors());

// Stripe webhook needs raw body - mount BEFORE express.json()
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "oliver-shop-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/productos", productRoutes);
app.use("/api/inventario", inventoryRoutes);
app.use("/api/ventas", saleRoutes);
app.use("/api/stripe", stripeRoutes);
app.use("/api/cortes", cashCutRoutes);

app.use((err, _req, res, _next) => {
  res.status(500).json({ message: "Error interno no controlado", error: err.message });
});

module.exports = app;
