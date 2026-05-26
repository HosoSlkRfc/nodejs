/**
 * routes/orden.routes.js
 * Avance 3: Rutas de órdenes de compra
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  crearOrden,
  misOrdenes,
  obtenerOrden,
  actualizarEstado
} = require('../controllers/orden.controller');

const { proteger, soloAdmin } = require('../middleware/auth.middleware');
const validar                  = require('../middleware/validar.middleware');

const validarOrden = [
  body('items').isArray({ min: 1 }).withMessage('Se requiere al menos un producto'),
  body('items.*.producto').notEmpty().withMessage('ID de producto requerido'),
  body('items.*.cantidad').isInt({ min: 1 }).withMessage('Cantidad mínima: 1'),
  body('direccionEnvio.calle').notEmpty().withMessage('Calle requerida'),
  body('direccionEnvio.ciudad').notEmpty().withMessage('Ciudad requerida'),
  body('direccionEnvio.cp').notEmpty().withMessage('Código postal requerido')
];

// Todas las rutas de órdenes requieren autenticación
router.use(proteger);

router.post('/',    validarOrden, validar, crearOrden);
router.get('/',     misOrdenes);
router.get('/:id',  obtenerOrden);

// Solo admin puede cambiar estado
router.put('/:id/estado', soloAdmin,
  body('estado')
    .isIn(['pendiente','procesando','enviado','entregado','cancelado'])
    .withMessage('Estado inválido'),
  validar,
  actualizarEstado
);

module.exports = router;
