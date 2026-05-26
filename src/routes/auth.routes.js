/**
 * routes/auth.routes.js
 * Avance 2: Rutas de autenticación con validación de inputs (prevención XSS/SQLi)
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const { registro, login, perfil } = require('../controllers/auth.controller');
const { proteger }                = require('../middleware/auth.middleware');
const validar                     = require('../middleware/validar.middleware');

// Validaciones de registro
const validarRegistro = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 2 }).withMessage('Nombre muy corto')
    .escape(),   // ← previene XSS
  body('email')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Contraseña mínimo 6 caracteres')
];

// Validaciones de login
const validarLogin = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('Contraseña requerida')
];

// POST /api/auth/registro
router.post('/registro', validarRegistro, validar, registro);

// POST /api/auth/login
router.post('/login', validarLogin, validar, login);

// GET /api/auth/perfil  (protegida)
router.get('/perfil', proteger, perfil);

module.exports = router;
