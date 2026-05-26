/**
 * middleware/logger.js
 * Avance 4: Monitoreo y logging de peticiones HTTP con Morgan
 */

const morgan = require('morgan');
const fs     = require('fs');
const path   = require('path');

const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

// Stream a archivo para producción
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' }
);

// Formato legible en consola para desarrollo
const loggerDesarrollo = morgan('dev');

// Formato estándar Apache a archivo en producción
const loggerProduccion = morgan('combined', { stream: accessLogStream });

module.exports = process.env.NODE_ENV === 'production'
  ? loggerProduccion
  : loggerDesarrollo;
