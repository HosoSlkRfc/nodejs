/**
 * controllers/producto.controller.js
 * Avance 3: CRUD completo con consultas a MongoDB
 */

const Producto = require('../models/producto.model');

// ─── GET /api/productos ────────────────────────────────────────────────────────
const obtenerProductos = async (req, res, next) => {
  try {
    const { categoria, buscar, pagina = 1, limite = 10 } = req.query;

    // Construir filtro dinámico (consultas flexibles)
    const filtro = { activo: true };
    if (categoria) filtro.categoria = categoria;
    if (buscar)    filtro.$text = { $search: buscar };

    const skip = (pagina - 1) * limite;

    const [productos, total] = await Promise.all([
      Producto.find(filtro)
        .skip(skip)
        .limit(Number(limite))
        .sort({ createdAt: -1 }),
      Producto.countDocuments(filtro)
    ]);

    res.json({
      total,
      pagina:   Number(pagina),
      paginas:  Math.ceil(total / limite),
      productos
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/productos/:id ────────────────────────────────────────────────────
const obtenerProducto = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);

    if (!producto || !producto.activo) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json({ producto });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/productos ───────────────────────────────────────────────────────
const crearProducto = async (req, res, next) => {
  try {
    const producto = await Producto.create({
      ...req.body,
      creadoPor: req.usuario._id
    });

    res.status(201).json({
      mensaje: '✅ Producto creado',
      producto
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/productos/:id ────────────────────────────────────────────────────
const actualizarProducto = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json({ mensaje: '✅ Producto actualizado', producto });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/productos/:id ─────────────────────────────────────────────────
const eliminarProducto = async (req, res, next) => {
  try {
    // Soft delete: marcamos como inactivo en lugar de borrar
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json({ mensaje: '✅ Producto eliminado correctamente.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
