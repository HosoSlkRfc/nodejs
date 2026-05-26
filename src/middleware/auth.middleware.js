/**
 * middleware/auth.middleware.js
 * Avance 2: Autenticación y autorización con JWT
 */

const jwt      = require('jsonwebtoken');
const Usuario  = require('../models/usuario.model');

// ─── Verificar token JWT ───────────────────────────────────────────────────────
const proteger = async (req, res, next) => {
  try {
    // 1. Obtener el token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Acceso denegado. Token no proporcionado.'
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Buscar el usuario en la base de datos
    const usuario = await Usuario.findById(decoded.id);

    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Token inválido o usuario desactivado.' });
    }

    // 4. Adjuntar usuario a la request
    req.usuario = usuario;
    next();

  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado. Inicia sesión nuevamente.' });
    }
    next(err);
  }
};

// ─── Verificar rol (autorización) ─────────────────────────────────────────────
const soloAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({
      error: 'Acceso restringido. Se requieren permisos de administrador.'
    });
  }
  next();
};

module.exports = { proteger, soloAdmin };
