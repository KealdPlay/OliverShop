const express = require("express");
const { getResumenTurno, realizarCorte, getHistorial } = require("../controllers/cashCutController");
const { auth, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/resumen", auth, allowRoles("Administrador"), getResumenTurno);
router.post("/", auth, allowRoles("Administrador"), realizarCorte);
router.get("/historial", auth, allowRoles("Administrador"), getHistorial);

module.exports = router;
