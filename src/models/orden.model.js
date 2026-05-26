/**
 * models/orden.model.js
 * Avance 3: Esquema de Orden de compra
 */

const mongoose = require('mongoose');

const itemOrdenSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  cantidad: {
    type: Number,
    required: true,
    min: [1, 'La cantidad mínima es 1']
  },
  precioUnitario: {
    type: Number,
    required: true
  }
});

const ordenSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  items: [itemOrdenSchema],
  total: {
    type: Number,
    required: true,
    min: 0
  },
  estado: {
    type: String,
    enum: ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'],
    default: 'pendiente'
  },
  direccionEnvio: {
    calle:   { type: String, required: true },
    ciudad:  { type: String, required: true },
    cp:      { type: String, required: true },
    pais:    { type: String, default: 'México' }
  }
}, {
  timestamps: true
});

// Calcular total automáticamente antes de guardar
ordenSchema.pre('save', function (next) {
  if (this.items && this.items.length > 0) {
    this.total = this.items.reduce(
      (sum, item) => sum + item.cantidad * item.precioUnitario, 0
    );
  }
  next();
});

module.exports = mongoose.model('Orden', ordenSchema);
