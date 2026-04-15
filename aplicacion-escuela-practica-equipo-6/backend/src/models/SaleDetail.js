const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SaleDetail = sequelize.define(
  "detalle_venta",
  {
    id_detalle: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cantidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    tableName: "detalle_venta",
    timestamps: false,
  }
);

module.exports = SaleDetail;
