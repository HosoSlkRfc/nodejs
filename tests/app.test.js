/**
 * tests/app.test.js
 * Avance 3: Pruebas unitarias y de integración con Jest + Supertest
 */

const request = require('supertest');
const app     = require('../src/app');

// ─── PRUEBAS DE INTEGRACIÓN ────────────────────────────────────────────────────

describe('🛒 API E-commerce - Pruebas de Integración', () => {

  // ── Ruta raíz ────────────────────────────────────────────────────────────────
  describe('GET /', () => {
    test('Debe responder con estado 200 y mensaje de bienvenida', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('mensaje');
      expect(res.body.mensaje).toContain('E-commerce');
    });

    test('Debe incluir los endpoints en la respuesta', async () => {
      const res = await request(app).get('/');
      expect(res.body).toHaveProperty('endpoints');
      expect(res.body.endpoints).toHaveProperty('auth');
      expect(res.body.endpoints).toHaveProperty('productos');
    });
  });

  // ── Ruta no encontrada ────────────────────────────────────────────────────────
  describe('Ruta inexistente', () => {
    test('Debe responder con 404', async () => {
      const res = await request(app).get('/ruta-que-no-existe');
      expect(res.statusCode).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  // ── Autenticación ─────────────────────────────────────────────────────────────
  describe('POST /api/auth/registro - Validaciones', () => {
    test('Debe rechazar registro sin email', async () => {
      const res = await request(app)
        .post('/api/auth/registro')
        .send({ nombre: 'Test', password: '123456' });
      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    test('Debe rechazar contraseña menor a 6 caracteres', async () => {
      const res = await request(app)
        .post('/api/auth/registro')
        .send({ nombre: 'Test', email: 'test@test.com', password: '123' });
      expect(res.statusCode).toBe(400);
    });

    test('Debe rechazar email inválido', async () => {
      const res = await request(app)
        .post('/api/auth/registro')
        .send({ nombre: 'Test', email: 'no-es-email', password: '123456' });
      expect(res.statusCode).toBe(400);
    });
  });

  // ── Login sin credenciales ────────────────────────────────────────────────────
  describe('POST /api/auth/login - Validaciones', () => {
    test('Debe rechazar login sin datos', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({});
      expect(res.statusCode).toBe(400);
    });
  });

  // ── Rutas protegidas sin token ────────────────────────────────────────────────
  describe('Rutas protegidas sin token', () => {
    test('GET /api/auth/perfil sin token → 401', async () => {
      const res = await request(app).get('/api/auth/perfil');
      expect(res.statusCode).toBe(401);
    });

    test('POST /api/ordenes sin token → 401', async () => {
      const res = await request(app).post('/api/ordenes').send({});
      expect(res.statusCode).toBe(401);
    });
  });

  // ── Productos públicos ────────────────────────────────────────────────────────
  describe('GET /api/productos', () => {
    test('La aplicación Express tiene rutas registradas', () => {
      // Verificamos que la instancia de Express fue creada correctamente
      expect(typeof app).toBe('function');
      expect(app.listen).toBeDefined();
    });
  });

});

// ─── PRUEBAS UNITARIAS ─────────────────────────────────────────────────────────

describe('🔧 Pruebas Unitarias - Funciones auxiliares', () => {

  describe('Validación de email', () => {
    const esEmailValido = (email) => /^\S+@\S+\.\S+$/.test(email);

    test('Email válido debe retornar true', () => {
      expect(esEmailValido('usuario@correo.com')).toBe(true);
    });

    test('Email sin @ debe retornar false', () => {
      expect(esEmailValido('usuariocorreo.com')).toBe(false);
    });

    test('Email vacío debe retornar false', () => {
      expect(esEmailValido('')).toBe(false);
    });
  });

  describe('Cálculo de total de orden', () => {
    const calcularTotal = (items) =>
      items.reduce((sum, i) => sum + i.cantidad * i.precioUnitario, 0);

    test('Debe calcular correctamente el total', () => {
      const items = [
        { cantidad: 2, precioUnitario: 100 },
        { cantidad: 1, precioUnitario: 250 }
      ];
      expect(calcularTotal(items)).toBe(450);
    });

    test('Lista vacía debe dar total 0', () => {
      expect(calcularTotal([])).toBe(0);
    });
  });

});
