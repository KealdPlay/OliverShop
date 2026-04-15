const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

async function register(req, res) {
  try {
    const { nombre, usuario, contrasena, rol } = req.body;
    if (!nombre || !usuario || !contrasena) {
      return res.status(400).json({ message: "Datos incompletos para registro" });
    }

    const existing = await User.findOne({ where: { usuario } });
    if (existing) {
      return res.status(409).json({ message: "El usuario ya existe" });
    }

    const hashed = await bcrypt.hash(contrasena, 10);
    const newUser = await User.create({
      nombre,
      usuario,
      contrasena: hashed,
      rol: rol || "Cajero",
    });

    return res.status(201).json({
      id_usuario: newUser.id_usuario,
      nombre: newUser.nombre,
      usuario: newUser.usuario,
      rol: newUser.rol,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al registrar usuario", error: error.message });
  }
}

async function login(req, res) {
  try {
    const { usuario, contrasena } = req.body;
    if (!usuario || !contrasena) {
      return res.status(400).json({ message: "Credenciales incompletas" });
    }

    const user = await User.findOne({ where: { usuario } });
    if (!user) {
      return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
    }

    const matches = await bcrypt.compare(contrasena, user.contrasena);
    if (!matches) {
      return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
    }

    const token = jwt.sign(
      {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        usuario: user.usuario,
        rol: user.rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );

    return res.json({
      token,
      user: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        usuario: user.usuario,
        rol: user.rol,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al iniciar sesion", error: error.message });
  }
}

module.exports = { register, login };
