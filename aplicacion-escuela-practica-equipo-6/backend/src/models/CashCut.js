const { DataTypes, Sequelize } = require("sequelize");
const sequelize = require("../config/database");

const CashCut = sequelize.define(
  "cortes_caja",
  {
    id_corte: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    fecha_apertura: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    fecha_cierre: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("GETDATE()"),
    },
    total_efectivo: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    total_tarjeta: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    total_general: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    num_ventas: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "cortes_caja",
    timestamps: false,
  }
);

module.exports = CashCut;
