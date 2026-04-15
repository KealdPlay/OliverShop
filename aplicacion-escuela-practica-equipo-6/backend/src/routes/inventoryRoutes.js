const express = require("express");
const { updateStock } = require("../controllers/inventoryController");
const { auth, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.put("/:id", auth, allowRoles("Administrador"), updateStock);

module.exports = router;
