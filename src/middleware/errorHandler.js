/**
 * middleware/errorHandler.js
 * Manejo centralizado de errores — Avance 2
 */

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let mensaje    = err.message    || 'Error interno del servidor';

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errores = Object.values(err.errors).map(e => e.message);
    mensaje = errores.join(', ');
  }

  // Error de clave duplicada en MongoDB (email ya registrado)
  if (err.code === 11000) {
    statusCode = 400;
    const campo = Object.keys(err.keyValue)[0];
    mensaje = `El ${campo} ya está registrado.`;
  }

  // Error de ID inválido en MongoDB
  if (err.name === 'CastError') {
    statusCode = 400;
    mensaje = `ID inválido: ${err.value}`;
  }

  console.error(`❌ [${new Date().toISOString()}] ${statusCode} - ${mensaje}`);

  res.status(statusCode).json({
    error: mensaje,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
