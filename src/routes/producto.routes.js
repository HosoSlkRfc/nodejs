/**
 * routes/producto.routes.js
 * Avance 2: Rutas modulares para productos con autenticación y autorización
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/producto.controller');

const { proteger, soloAdmin } = require('../middleware/auth.middleware');
const validar                  = require('../middleware/validar.middleware');

// Validaciones de producto
const validarProducto = [
  body('nombre').trim().notEmpty().withMessage('Nombre obligatorio').escape(),
  body('descripcion').trim().notEmpty().withMessage('Descripción obligatoria').escape(),
  body('precio').isFloat({ min: 0 }).withMessage('Precio debe ser número positivo'),
  body('categoria')
    .isIn(['electronica', 'ropa', 'hogar', 'deportes', 'otros'])
    .withMessage('Categoría inválida'),
  body('stock').isInt({ min: 0 }).withMessage('Stock debe ser entero no negativo')
];

// Rutas públicas
router.get('/',    obtenerProductos);
router.get('/:id', obtenerProducto);

// Rutas protegidas (solo admin)
router.post('/',    proteger, soloAdmin, validarProducto, validar, crearProducto);
router.put('/:id',  proteger, soloAdmin, actualizarProducto);
router.delete('/:id', proteger, soloAdmin, eliminarProducto);

module.exports = router;
