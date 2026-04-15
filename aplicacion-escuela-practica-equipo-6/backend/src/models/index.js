const sequelize = require("../config/database");
const User = require("./User");
const Product = require("./Product");
const Sale = require("./Sale");
const SaleDetail = require("./SaleDetail");
const InventoryMovement = require("./InventoryMovement");
const CashCut = require("./CashCut");

User.hasMany(Sale, { foreignKey: "id_usuario" });
Sale.belongsTo(User, { foreignKey: "id_usuario" });

Sale.hasMany(SaleDetail, { foreignKey: "id_venta" });
SaleDetail.belongsTo(Sale, { foreignKey: "id_venta" });

Product.hasMany(SaleDetail, { foreignKey: "id_producto" });
SaleDetail.belongsTo(Product, { foreignKey: "id_producto" });

Product.hasMany(InventoryMovement, { foreignKey: "id_producto" });
InventoryMovement.belongsTo(Product, { foreignKey: "id_producto" });

User.hasMany(CashCut, { foreignKey: "id_usuario" });
CashCut.belongsTo(User, { foreignKey: "id_usuario" });

module.exports = {
  sequelize,
  User,
  Product,
  Sale,
  SaleDetail,
  InventoryMovement,
  CashCut,
};
