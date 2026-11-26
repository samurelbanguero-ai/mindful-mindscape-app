const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const authValidator = require('../validators/auth.validator');
const { assertRejected } = require('./support/assertions');

// Registro válido de referencia: cada caso inválido cambia un solo campo,
// así la prueba solo puede fallar por la regla que se está verificando.
const VALID_REGISTER = { email: 'ana@uni.edu', username: 'ana_perez', password: 'Segura123', visibility: 'publico' };

describe('AuthValidator.validatePassword', () => {
  test('acepta una contraseña con minúscula, mayúscula y número', () => {
    assert.doesNotThrow(() => authValidator.validatePassword('Segura123'));
  });

  const invalidPasswords = [
    ['tiene menos de 8 caracteres', 'Ab1'],
    ['supera los 128 caracteres', 'Aa1' + 'x'.repeat(126)],
    ['no tiene minúsculas', 'SEGURA123'],
    ['no tiene mayúsculas', 'segura123'],
    ['no tiene números', 'SeguraSinNum'],
    ['contiene espacios', 'Segura 123'],
    ['no es texto', 12345678]
  ];

  for (const [rule, password] of invalidPasswords) {
    test(`rechaza la contraseña que ${rule}`, () => {
      assertRejected(() => authValidator.validatePassword(password));
    });
  }
});

describe('AuthValidator.validateRegister', () => {
  test('acepta un registro válido', () => {
    assert.doesNotThrow(() => authValidator.validateRegister(VALID_REGISTER));
  });

  const invalidFields = [
    ['un email sin dominio', { email: 'ana@uni' }],
    ['un email de más de 100 caracteres', { email: `${'a'.repeat(95)}@uni.edu` }],
    ['un username con espacios o símbolos', { username: 'ana pérez!' }],
    ['un username de menos de 3 caracteres', { username: 'an' }],
    ['una visibilidad fuera del catálogo', { visibility: 'secreto' }],
    ['un registro con campos obligatorios vacíos', { email: '  ' }]
  ];

  for (const [rule, change] of invalidFields) {
    test(`rechaza ${rule}`, () => {
      assertRejected(() => authValidator.validateRegister({ ...VALID_REGISTER, ...change }));
    });
  }
});

describe('AuthValidator.validateLogin', () => {
  test('rechaza un inicio de sesión con email en blanco', () => {
    assertRejected(() => authValidator.validateLogin({ email: '   ', password: 'Segura123' }));
  });
});
