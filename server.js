/**
 * server.js - Punto de entrada de la API E-commerce
 * Avance 1: Servidor básico con Node.js y demostración del Event Loop
 */

require('dotenv').config();
const conectarDB = require('./src/config/database');
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

conectarDB();

// ─────────────────────────────────────────────
// DEMOSTRACIÓN DEL EVENT LOOP Y ASINCRONÍA
// ─────────────────────────────────────────────

console.log('1️⃣  [SÍNCRONO] Iniciando servidor...');

// setTimeout → Macro-tarea (se ejecuta después de I/O)
setTimeout(() => {
  console.log('4️⃣  [MACRO-TAREA] setTimeout: Event Loop en acción');
}, 0);

// Promise → Micro-tarea (se ejecuta antes que setTimeout)
Promise.resolve().then(() => {
  console.log('3️⃣  [MICRO-TAREA] Promise resuelta: alta prioridad en el Event Loop');
});

console.log('2️⃣  [SÍNCRONO] Configuración lista, esperando conexiones...');

// ─────────────────────────────────────────────
// INICIO DEL SERVIDOR
// ─────────────────────────────────────────────

const server = app.listen(PORT, () => {
  console.log(`\n✅ Servidor E-commerce corriendo en http://localhost:${PORT}`);
  console.log(`📦 Ambiente: ${process.env.NODE_ENV}`);
  console.log(`📋 Endpoints disponibles:`);
  console.log(`   GET  http://localhost:${PORT}/`);
  console.log(`   GET  http://localhost:${PORT}/api/productos`);
  console.log(`   POST http://localhost:${PORT}/api/auth/registro`);
  console.log(`   POST http://localhost:${PORT}/api/auth/login\n`);
});

// Manejo de errores no capturados (buena práctica en Node.js)
process.on('unhandledRejection', (err) => {
  console.error('❌ Error no manejado:', err.message);
  server.close(() => process.exit(1));
});

module.exports = server;
