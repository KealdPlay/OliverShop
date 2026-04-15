const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
  "usuarios",
  {
    id_usuario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    usuario: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    contrasena: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "contraseña",
    },
    rol: {
      type: DataTypes.ENUM("Administrador", "Cajero"),
      allowNull: false,
      defaultValue: "Cajero",
    },
  },
  {
    tableName: "usuarios",
    timestamps: false,
  }
);

module.exports = User;
