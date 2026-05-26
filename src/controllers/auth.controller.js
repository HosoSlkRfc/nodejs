/**
 * controllers/auth.controller.js
 * Avance 2: Lógica de autenticación y autorización
 */

const jwt      = require('jsonwebtoken');
const Usuario  = require('../models/usuario.model');

// Generar token JWT
const generarToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// ─── POST /api/auth/registro ───────────────────────────────────────────────────
const registro = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;

    // Verificar si el email ya existe
    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ error: 'El email ya está registrado.' });
    }

    // Crear usuario (la contraseña se hashea en el modelo pre-save)
    const usuario = await Usuario.create({ nombre, email, password });

    const token = generarToken(usuario._id);

    res.status(201).json({
      mensaje: '✅ Usuario registrado exitosamente',
      token,
      usuario: {
        id:     usuario._id,
        nombre: usuario.nombre,
        email:  usuario.email,
        rol:    usuario.rol
      }
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario incluyendo el campo password (oculto por defecto)
    const usuario = await Usuario.findOne({ email }).select('+password');

    if (!usuario || !(await usuario.compararPassword(password))) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos.' });
    }

    if (!usuario.activo) {
      return res.status(401).json({ error: 'Cuenta desactivada.' });
    }

    const token = generarToken(usuario._id);

    res.json({
      mensaje: '✅ Login exitoso',
      token,
      usuario: {
        id:     usuario._id,
        nombre: usuario.nombre,
        email:  usuario.email,
        rol:    usuario.rol
      }
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/perfil ──────────────────────────────────────────────────────
const perfil = async (req, res) => {
  res.json({
    usuario: {
      id:        req.usuario._id,
      nombre:    req.usuario.nombre,
      email:     req.usuario.email,
      rol:       req.usuario.rol,
      creadoEn:  req.usuario.createdAt
    }
  });
};

module.exports = { registro, login, perfil };
