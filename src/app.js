/**
 * app.js - Configuración de Express
 * Avance 2: Estructura modular, rutas, seguridad y middlewares
 */

const express = require('express');
const helmet  = require('helmet');
const cors    = require('cors');
const rateLimit = require('express-rate-limit');
const logger  = require('./middleware/logger');

// Importar rutas
const authRoutes     = require('./routes/auth.routes');
const productoRoutes = require('./routes/producto.routes');
const ordenRoutes    = require('./routes/orden.routes');

// Importar middleware de errores
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ─────────────────────────────────────────────
// AVANCE 4: MONITOREO — Logging de peticiones HTTP
// ─────────────────────────────────────────────

// Morgan registra cada petición (consola en dev, archivo en producción)
app.use(logger);

// ─────────────────────────────────────────────
// AVANCE 2: SEGURIDAD — Middlewares globales
// ─────────────────────────────────────────────

// Helmet agrega headers HTTP de seguridad (previene XSS, clickjacking, etc.)
app.use(helmet());

// CORS — controla qué dominios pueden consumir la API
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? 'https://mi-tienda.com'
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate Limiting — previene ataques de fuerza bruta (máx 100 req / 15 min)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Demasiadas solicitudes, intenta de nuevo en 15 minutos.' }
});
app.use('/api/', limiter);

// Rate Limiting más estricto para autenticación
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos de login. Espera 15 minutos.' }
});
app.use('/api/auth/', authLimiter);

// Parseo de JSON (previene payloads grandes — protección básica DoS)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
// RUTA RAÍZ — Verificación del servidor (Avance 1)
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    mensaje: '🛒 API E-commerce - Backend con Node.js',
    version: '1.0.0',
    estado: 'activo',
    endpoints: {
      auth:      '/api/auth',
      productos: '/api/productos',
      ordenes:   '/api/ordenes'
    }
  });
});

// ─────────────────────────────────────────────
// AVANCE 2: RUTAS MODULARES
// ─────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/ordenes',   ordenRoutes);

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Middleware global de manejo de errores
app.use(errorHandler);

module.exports = app;
