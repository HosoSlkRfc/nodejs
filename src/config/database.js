/**
 * config/database.js
 * Avance 3: Configuración de conexión a MongoDB con Mongoose (ODM)
 */

const mongoose = require('mongoose');

const conectarDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`❌ Error al conectar MongoDB: ${err.message}`);
    process.exit(1);
  }
};

// Eventos de conexión para monitoreo
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB desconectado');
});

mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconectado');
});

module.exports = conectarDB;
