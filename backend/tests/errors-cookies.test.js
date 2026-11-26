const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../exceptions/AppError');
const NotFoundError = require('../exceptions/NotFoundError');
const UnauthorizedError = require('../exceptions/UnauthorizedError');
const ValidationError = require('../exceptions/ValidationError');
const { setRefreshCookie, clearRefreshCookie } = require('../utils/cookies');

describe('Errores de negocio', () => {
  const cases = [
    [ValidationError, 400, 'fail'],
    [UnauthorizedError, 401, 'fail'],
    [NotFoundError, 404, 'fail'],
    [AppError, 500, 'error']
  ];

  for (const [ErrorClass, statusCode, status] of cases) {
    test(`${ErrorClass.name} responde con HTTP ${statusCode}`, () => {
      const error = new ErrorClass('mensaje');
      assert.equal(error.statusCode, statusCode);
      assert.equal(error.status, status);
      assert.ok(error instanceof AppError);
    });
  }
});

describe('Cookie del refresh token', () => {
  // Doble de prueba (spy) de la respuesta de Express: registra las llamadas
  function fakeResponse() {
    const calls = [];
    return {
      calls,
      cookie: (name, value, options) => calls.push({ type: 'set', name, value, options }),
      clearCookie: (name, options) => calls.push({ type: 'clear', name, options })
    };
  }

  test('se crea HttpOnly y con duración de 7 días', () => {
    const res = fakeResponse();

    setRefreshCookie(res, 'rt-123');

    const [call] = res.calls;
    assert.equal(call.name, 'refreshToken');
    assert.equal(call.value, 'rt-123');
    assert.equal(call.options.httpOnly, true);
    assert.equal(call.options.maxAge, 7 * 24 * 60 * 60 * 1000);
  });

  test('al cerrar sesión se borra con las mismas opciones', () => {
    const res = fakeResponse();

    clearRefreshCookie(res);

    const [call] = res.calls;
    assert.equal(call.type, 'clear');
    assert.equal(call.name, 'refreshToken');
    assert.equal(call.options.httpOnly, true);
  });
});
