const { DataTypes, Sequelize } = require("sequelize");
const sequelize = require("../config/database");

const InventoryMovement = sequelize.define(
  "movimientos_inventario",
  {
    id_movimiento: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    tipo: {
      type: DataTypes.ENUM("entrada", "salida", "ajuste"),
      allowNull: false,
    },
    cantidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    motivo: {
      type: DataTypes.STRING(200),
      allowNull: false,
      defaultValue: "operacion",
    },
    fecha: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("GETDATE()"),
    },
  },
  {
    tableName: "movimientos_inventario",
    timestamps: false,
  }
);

module.exports = InventoryMovement;
