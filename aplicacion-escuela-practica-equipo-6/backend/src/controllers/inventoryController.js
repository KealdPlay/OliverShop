const { Product, InventoryMovement } = require("../models");

async function updateStock(req, res) {
  try {
    const { id } = req.params;
    const { cantidad, tipo, motivo } = req.body;

    const product = await Product.findByPk(id);
    if (!product || !product.activo) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      return res.status(400).json({ message: "La cantidad debe ser un entero positivo" });
    }

    const stockAnterior = product.stock;
    let nuevoStock = stockAnterior;
    if (tipo === "entrada") nuevoStock += cantidad;
    else if (tipo === "salida") nuevoStock -= cantidad;
    else return res.status(400).json({ message: "Tipo invalido. Use entrada o salida" });

    if (nuevoStock < 0) {
      return res.status(400).json({ message: "Stock insuficiente para salida" });
    }

    await product.update({ stock: nuevoStock });
    await InventoryMovement.create({
      id_producto: product.id_producto,
      tipo,
      cantidad,
      motivo: motivo || "actualizacion manual",
    });

    return res.json({
      message: "Stock actualizado",
      id_producto: product.id_producto,
      stock_anterior: stockAnterior,
      stock_actual: nuevoStock,
      alerta_stock_bajo: nuevoStock <= 5,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al actualizar inventario", error: error.message });
  }
}

module.exports = { updateStock };
