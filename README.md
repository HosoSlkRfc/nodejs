# E-commerce API — Portafolio de Servicios en Node.js

> **Proyecto Final — Backend con Node.js | Universidad Tecmilenio**  
> Aplicación web completa y escalable con prácticas de seguridad, base de datos, despliegue con Docker y arquitectura de microservicios.

---

## Descripción del Proyecto

Este proyecto es una **API RESTful de E-commerce** construida con Node.js como tecnología principal. Permite gestionar usuarios, productos y órdenes de compra, implementando las mejores prácticas de seguridad, persistencia de datos y optimización de desempeño.

**Temática elegida:** Tienda en línea / E-commerce  
**Tecnología base:** Node.js v20+ con Express

---

## Estructura del Proyecto

```
ecommerce-api/
├── server.js                    # Punto de entrada + demostración Event Loop
├── .env                         # Variables de entorno (no subir a Git)
├── .env.example                 # Plantilla de variables de entorno
├── .env.test                    # Variables para entorno de pruebas
├── Dockerfile                   # Contenedor Docker
├── docker-compose.yml           # Arquitectura de microservicios
├── pm2.config.js                # Configuración PM2 (monitoreo y clustering)
├── jest.config.js               # Configuración de pruebas Jest
├── package.json
├── logs/                        # Logs generados en producción
├── .vscode/
│   └── launch.json              # Configuración de debugging en VS Code
└── src/
    ├── app.js                   # Configuración Express + middlewares
    ├── config/
    │   └── database.js          # Conexión a MongoDB con Mongoose
    ├── models/
    │   ├── usuario.model.js     # Esquema de Usuario
    │   ├── producto.model.js    # Esquema de Producto
    │   └── orden.model.js       # Esquema de Orden
    ├── controllers/
    │   ├── auth.controller.js   # Lógica de autenticación
    │   ├── producto.controller.js
    │   └── orden.controller.js
    ├── routes/
    │   ├── auth.routes.js       # Rutas de autenticación
    │   ├── producto.routes.js
    │   └── orden.routes.js
    └── middleware/
        ├── auth.middleware.js   # Verificación JWT
        ├── validar.middleware.js # Validación de inputs
        ├── logger.js            # Logging HTTP con Morgan
        └── errorHandler.js      # Manejo centralizado de errores
tests/
├── setup.js                     # Configuración del entorno de test
└── app.test.js                  # Pruebas unitarias e integración (Jest)
```

---

## Avance 1 — Servidor Básico con Node.js

### ¿Qué se implementó?
- Instalación y configuración de Node.js
- Creación del proyecto con `npm init`
- Servidor HTTP básico con Express
- Demostración del **Event Loop** y asincronía

### Demostración del Event Loop
En `server.js` se puede observar el orden de ejecución del Event Loop:
```
1️⃣  [SÍNCRONO]     - Código principal
2️⃣  [SÍNCRONO]     - Segundo bloque síncrono
3️⃣  [MICRO-TAREA]  - Promise.resolve() (alta prioridad)
4️⃣  [MACRO-TAREA]  - setTimeout (cola de macrotareas)
```
Esto ilustra cómo Node.js maneja la asincronía sin bloquear el hilo principal.

### Cómo ejecutar
```bash
npm install
node server.js
# Verificar en: http://localhost:3000
```

### Reflexión
El Event Loop de Node.js es el corazón de su modelo asíncrono. Entender la diferencia entre microtareas (Promises) y macrotareas (setTimeout) es clave para escribir código eficiente y predecible. Node.js puede manejar miles de conexiones concurrentes sin crear un hilo por cada una, lo que lo hace ideal para APIs.

---

## Avance 2 — Aplicación Web Segura con Express

### ¿Qué se implementó?

#### Organización modular
El código está separado en capas (patrón MVC):
- **Routes** → definen los endpoints
- **Controllers** → contienen la lógica de negocio
- **Middleware** → funciones intermedias reutilizables
- **Models** → esquemas de datos

#### Seguridad implementada
| Medida | Tecnología | Propósito |
|--------|-----------|-----------|
| Headers seguros | `helmet` | Previene XSS, clickjacking, MIME sniffing |
| Rate Limiting | `express-rate-limit` | Previene fuerza bruta (100 req/15min) |
| Autenticación | `jsonwebtoken` (JWT) | Tokens firmados para identificar usuarios |
| Hash de contraseñas | `bcryptjs` (salt rounds: 12) | Nunca se guarda la contraseña en texto plano |
| Validación de inputs | `express-validator` + `.escape()` | Previene XSS e inyección |
| CORS controlado | `cors` | Restringe orígenes en producción |
| Payload limitado | `express.json({ limit: '10kb' })` | Previene ataques DoS |

#### Endpoints de autenticación
```
POST /api/auth/registro   → Crear cuenta
POST /api/auth/login      → Obtener token JWT
GET  /api/auth/perfil     → Ver mi perfil (requiere token)
```

#### Uso del token JWT
```bash
# 1. Registrarse
POST /api/auth/registro
{ "nombre": "Juan", "email": "juan@mail.com", "password": "123456" }

# 2. Login → recibir token
POST /api/auth/login
{ "email": "juan@mail.com", "password": "123456" }

# 3. Usar token en header
Authorization: Bearer <token>
```

### Reflexión
La seguridad no es opcional. Implementar helmet, rate limiting, JWT y validación de inputs desde el inicio ahorra problemas graves en producción. La organización modular del código facilita enormemente el mantenimiento: cada capa tiene una única responsabilidad y puede modificarse sin afectar las demás.

---

## Avance 3 — Integración de Base de Datos y Despliegue

### Base de datos elegida: MongoDB (No Relacional)
**Justificación:** MongoDB es ideal para e-commerce por su flexibilidad en el esquema de productos (cada categoría puede tener atributos distintos) y su capacidad de escalar horizontalmente con facilidad.

### ORM/ODM utilizado: Mongoose
- Definición de **esquemas** con validaciones integradas
- **Middleware pre-save** para hashear contraseñas automáticamente
- **Índices** para optimizar búsquedas por texto
- **Populate** para relacionar documentos entre colecciones

### Modelos de datos
```
Usuario  →  nombre, email, password (hashed), rol, activo
Producto →  nombre, descripción, precio, categoría, stock, imagen
Orden    →  usuario, items[], total (calculado), estado, direccionEnvio
```

### Operaciones CRUD implementadas
```
GET    /api/productos          → Listar (con paginación y filtros)
GET    /api/productos/:id      → Obtener uno
POST   /api/productos          → Crear (solo admin)
PUT    /api/productos/:id      → Actualizar (solo admin)
DELETE /api/productos/:id      → Soft delete (solo admin)

POST   /api/ordenes            → Crear orden (verifica stock)
GET    /api/ordenes            → Mis órdenes
GET    /api/ordenes/:id        → Ver orden específica
PUT    /api/ordenes/:id/estado → Cambiar estado (solo admin)
```

### Configuración de entornos
```bash
# Desarrollo (.env)
NODE_ENV=development
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/ecommerce_db

# Pruebas (.env.test)
NODE_ENV=test
MONGODB_URI=mongodb://localhost:27017/ecommerce_test

# Producción (variables del servidor / Docker)
NODE_ENV=production
MONGODB_URI=mongodb://mongo:27017/ecommerce_db
```

### Pruebas con Jest
```bash
npm test                  # Ejecutar todas las pruebas
npm run test:coverage     # Ver cobertura de código
```

Pruebas implementadas:
- **Integración:** rutas HTTP reales con Supertest (GET /, 404, auth, rutas protegidas)
- **Unitarias:** funciones de validación de email y cálculo de totales
- **Cobertura:** autenticación, autorización, validación de inputs, rutas 404

### Reflexión
Mongoose simplifica enormemente el trabajo con MongoDB. Los middlewares pre-save son muy poderosos para automatizar lógica como hashear contraseñas o calcular totales. Las pruebas automatizadas son fundamentales: dan confianza al realizar cambios y documentan el comportamiento esperado del sistema.

---

## Avance 4 — Microservicios y Optimización con Docker

### Arquitectura de Microservicios
```
┌─────────────────────────────────────────────┐
│         Docker Network: ecommerce            │
│                                             │
│  ┌──────────────┐   ┌──────────────────┐    │
│  │   API Node   │──▶│   MongoDB :27017 │    │
│  │   :3000      │   │  (healthcheck)   │    │
│  │ (healthcheck)│   └──────────────────┘    │
│  └──────┬───────┘                           │
│         │         ┌──────────────────┐       │
│         └────────▶│  Redis :6379     │       │
│                   │  (healthcheck)   │       │
│                   └──────────────────┘       │
└─────────────────────────────────────────────┘
```

Cada servicio tiene su propio contenedor, red interna y healthcheck, lo que permite escalarlos de forma independiente.

### Cómo desplegar con Docker
```bash
# Construir y levantar todos los servicios
docker-compose up --build

# Ver logs en tiempo real
docker-compose logs -f api

# Ver estado de los contenedores
docker-compose ps

# Detener servicios
docker-compose down
```

### Monitoreo con PM2
PM2 es el gestor de procesos estándar para Node.js en producción. Permite ejecutar la API en modo clúster aprovechando todos los núcleos del CPU.

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar en producción (modo clúster, todos los núcleos)
npm run start:prod

# Dashboard de monitoreo en tiempo real
npm run monitor
# Muestra: CPU, memoria, peticiones/seg, uptime, reinicios

# Ver logs
npm run logs

# Reinicio sin downtime (zero-downtime reload)
pm2 reload ecommerce-api
```

### Debugging con Node.js Inspector
```bash
# Iniciar con debugger
npm run debug
# Abre: chrome://inspect → "Open dedicated DevTools for Node"

# Desde VS Code: F5 → "Iniciar servidor (Debug)"
# O para tests: F5 → "Ejecutar pruebas Jest (Debug)"
```

El archivo `.vscode/launch.json` incluye tres configuraciones:
1. **Iniciar servidor (Debug)** — depuración con breakpoints
2. **Ejecutar pruebas Jest (Debug)** — debug de tests con .env.test
3. **Adjuntar al proceso** — conectar a proceso ya en ejecución (`--inspect`)

### Optimizaciones implementadas
1. **Paginación** en listado de productos → evita cargar toda la colección
2. **Índices en MongoDB** → búsquedas más rápidas por nombre y categoría
3. **Imagen Docker Alpine** → imagen ligera (menor tamaño, más segura)
4. **Solo dependencias de producción** en el contenedor (`npm ci --only=production`)
5. **Usuario non-root en Docker** → buena práctica de seguridad
6. **Health checks** en todos los servicios → Docker reinicia si hay fallo
7. **Clustering con PM2** → aprovecha múltiples núcleos del CPU
8. **Logging HTTP con Morgan** → registro de todas las peticiones en archivo

### Reflexión
Docker elimina el problema de "en mi máquina funciona". La arquitectura de microservicios permite escalar cada componente de forma independiente: si hay muchas consultas a la BD se escala MongoDB, si hay mucho tráfico se agregan instancias de la API. PM2 complementa esto en producción, gestionando procesos, reinicios automáticos y monitoreo en tiempo real.

---

## Resultados de Pruebas

```
✓ GET /                → 200 OK
✓ Ruta inexistente     → 404
✓ Registro sin email   → 400 (validación)
✓ Password corta       → 400 (validación)
✓ Email inválido       → 400 (validación)
✓ Login sin datos      → 400 (validación)
✓ Perfil sin token     → 401 (autenticación)
✓ Orden sin token      → 401 (autenticación)
✓ App Express creada   → instancia válida
✓ Email válido         → true (unitario)
✓ Email sin @          → false (unitario)
✓ Email vacío          → false (unitario)
✓ Total de orden       → 450 (unitario)
✓ Lista vacía          → 0 (unitario)
✓ App tiene rutas      → definidas correctamente

Tests: 15 passed, 15 total
```

---

## Tecnologías Utilizadas

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| Node.js | 20+ | Runtime principal |
| Express | 5.x | Framework web |
| MongoDB | 7.0 | Base de datos no relacional |
| Mongoose | 9.x | ODM para MongoDB |
| JWT | 9.x | Autenticación stateless |
| bcryptjs | 3.x | Hash seguro de contraseñas |
| Helmet | 8.x | Headers de seguridad HTTP |
| Morgan | 1.x | Logging de peticiones HTTP |
| express-rate-limit | 8.x | Protección contra fuerza bruta |
| express-validator | 7.x | Validación y sanitización de inputs |
| Docker | — | Containerización |
| Docker Compose | — | Orquestación de servicios |
| PM2 | — | Gestión de procesos en producción |
| Jest | 30.x | Framework de pruebas |
| Supertest | 7.x | Pruebas de integración HTTP |

---

## Comandos de Referencia Rápida

```bash
# Desarrollo
npm run dev              # Servidor con recarga automática (nodemon)
npm test                 # Ejecutar pruebas
npm run test:coverage    # Pruebas con reporte de cobertura
npm run debug            # Servidor con debugger activo

# Producción
npm run start:prod       # Iniciar con PM2 en modo clúster
npm run monitor          # Dashboard PM2
npm run logs             # Ver logs en tiempo real
npm run stop             # Detener proceso PM2

# Docker
docker-compose up --build     # Levantar todos los servicios
docker-compose down           # Detener y eliminar contenedores
docker-compose logs -f api    # Logs de la API
docker stats ecommerce_api    # Métricas de CPU y memoria
```
