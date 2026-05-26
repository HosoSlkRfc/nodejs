/**
 * pm2.config.js
 * Avance 4: Configuración de PM2 — Gestión de procesos, monitoreo y profiling
 *
 * Comandos útiles:
 *   pm2 start pm2.config.js --env production   → Iniciar en producción
 *   pm2 monit                                   → Dashboard de monitoreo
 *   pm2 logs ecommerce-api                      → Ver logs en tiempo real
 *   pm2 reload ecommerce-api                    → Reinicio sin downtime
 *   pm2 describe ecommerce-api                  → Detalles del proceso
 */

module.exports = {
  apps: [
    {
      name: 'ecommerce-api',
      script: 'server.js',

      // Cluster mode: aprovecha todos los núcleos del CPU
      instances: 'max',
      exec_mode: 'cluster',

      // Reinicio automático si consume más de 500 MB
      max_memory_restart: '500M',

      // No observar cambios en producción
      watch: false,

      // Variables de entorno — desarrollo
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },

      // Variables de entorno — producción
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      },

      // Configuración de logs
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      out_file:        './logs/pm2-out.log',
      error_file:      './logs/pm2-error.log',
      merge_logs:      true,

      // Reintentos en caso de crash
      min_uptime: '10s',
      max_restarts: 5
    }
  ]
};
