const express = require("express");
const { createSale, getDailySales, descargarTicket } = require("../controllers/saleController");
const { auth, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, allowRoles("Administrador", "Cajero"), createSale);
router.get("/reporte/diario", auth, allowRoles("Administrador"), getDailySales);
router.get("/:id/ticket", descargarTicket);

module.exports = router;
