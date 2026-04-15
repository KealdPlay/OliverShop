const { DataTypes, Sequelize } = require("sequelize");
const sequelize = require("../config/database");

const Sale = sequelize.define(
  "ventas",
  {
    id_venta: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    fecha: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("GETDATE()"),
    },
    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    impuesto: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    metodo_pago: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "efectivo",
    },
    recibido: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    cambio: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "ventas",
    timestamps: false,
  }
);

module.exports = Sale;
