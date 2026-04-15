const { Op } = require("sequelize");
const { Product } = require("../models");

async function getProducts(req, res) {
  try {
    const { codigo, all } = req.query;
    const where = {};
    if (all !== 'true') where.activo = true;
    if (codigo) where.codigo_barras = codigo;

    const products = await Product.findAll({
      where,
      order: [["nombre", "ASC"]],
    });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener productos", error: error.message });
  }
}

async function createProduct(req, res) {
  try {
    const { nombre, codigo_barras, precio, stock, categoria } = req.body;
    if (!nombre || !codigo_barras || precio === undefined || stock === undefined || !categoria) {
      return res.status(400).json({ message: "Datos incompletos para crear producto" });
    }

    const exists = await Product.findOne({
      where: {
        [Op.or]: [{ codigo_barras }, { nombre }],
      },
    });
    if (exists) {
      return res.status(409).json({ message: "Producto ya existe por nombre o codigo" });
    }

    const product = await Product.create({ nombre, codigo_barras, precio, stock, categoria });
    return res.status(201).json(product);
  } catch (error) {
    return res.status(500).json({ message: "Error al crear producto", error: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    await product.update(req.body);
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: "Error al actualizar producto", error: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    await product.update({ activo: false });
    return res.json({ message: "Producto dado de baja logicamente" });
  } catch (error) {
    return res.status(500).json({ message: "Error al eliminar producto", error: error.message });
  }
}

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };
