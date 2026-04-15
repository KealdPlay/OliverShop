const express = require("express");
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { auth, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, getProducts);
router.post("/", auth, allowRoles("Administrador"), createProduct);
router.put("/:id", auth, allowRoles("Administrador"), updateProduct);
router.delete("/:id", auth, allowRoles("Administrador"), deleteProduct);

module.exports = router;
