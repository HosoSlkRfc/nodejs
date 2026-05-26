/**
 * controllers/orden.controller.js
 * Avance 3: Gestión de órdenes de compra
 */

const Orden    = require('../models/orden.model');
const Producto = require('../models/producto.model');

// ─── POST /api/ordenes ─────────────────────────────────────────────────────────
const crearOrden = async (req, res, next) => {
  try {
    const { items, direccionEnvio } = req.body;

    // Verificar stock de cada producto
    const itemsConPrecio = await Promise.all(
      items.map(async (item) => {
        const producto = await Producto.findById(item.producto);

        if (!producto || !producto.activo) {
          throw { statusCode: 404, message: `Producto ${item.producto} no encontrado.` };
        }
        if (producto.stock < item.cantidad) {
          throw { statusCode: 400, message: `Stock insuficiente para ${producto.nombre}.` };
        }

        // Descontar stock
        await Producto.findByIdAndUpdate(item.producto, {
          $inc: { stock: -item.cantidad }
        });

        return {
          producto:       producto._id,
          cantidad:       item.cantidad,
          precioUnitario: producto.precio
        };
      })
    );

    const orden = await Orden.create({
      usuario:       req.usuario._id,
      items:         itemsConPrecio,
      direccionEnvio
    });

    res.status(201).json({ mensaje: '✅ Orden creada exitosamente', orden });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/ordenes ──────────────────────────────────────────────────────────
const misOrdenes = async (req, res, next) => {
  try {
    const ordenes = await Orden.find({ usuario: req.usuario._id })
      .populate('items.producto', 'nombre precio imagen')
      .sort({ createdAt: -1 });

    res.json({ total: ordenes.length, ordenes });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/ordenes/:id ──────────────────────────────────────────────────────
const obtenerOrden = async (req, res, next) => {
  try {
    const orden = await Orden.findById(req.params.id)
      .populate('usuario', 'nombre email')
      .populate('items.producto', 'nombre precio');

    if (!orden) {
      return res.status(404).json({ error: 'Orden no encontrada.' });
    }

    // Solo el dueño o un admin puede ver la orden
    if (orden.usuario._id.toString() !== req.usuario._id.toString()
        && req.usuario.rol !== 'admin') {
      return res.status(403).json({ error: 'Acceso denegado.' });
    }

    res.json({ orden });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ordenes/:id/estado (solo admin) ──────────────────────────────────
const actualizarEstado = async (req, res, next) => {
  try {
    const { estado } = req.body;
    const orden = await Orden.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true, runValidators: true }
    );

    if (!orden) return res.status(404).json({ error: 'Orden no encontrada.' });

    res.json({ mensaje: `✅ Estado actualizado a: ${estado}`, orden });
  } catch (err) {
    next(err);
  }
};

module.exports = { crearOrden, misOrdenes, obtenerOrden, actualizarEstado };
