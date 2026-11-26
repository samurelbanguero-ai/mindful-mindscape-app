const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const supportValidator = require('../validators/support.validator');
const { assertRejected } = require('./support/assertions');

describe('SupportValidator.validateRequest', () => {
  test('permite solicitar apoyo sin mensaje', () => {
    assert.doesNotThrow(() => supportValidator.validateRequest({}));
  });

  test('rechaza un mensaje de solicitud de 5001 caracteres', () => {
    assertRejected(() => supportValidator.validateRequest({ message: 'm'.repeat(5001) }));
  });
});

describe('SupportValidator.validateMessage', () => {
  test('acepta un mensaje normal en el chat de apoyo', () => {
    assert.doesNotThrow(() => supportValidator.validateMessage('Hola, ¿cómo te has sentido?'));
  });

  test('rechaza un mensaje vacío', () => {
    assertRejected(() => supportValidator.validateMessage('   '));
  });

  test('rechaza un mensaje de 3001 caracteres', () => {
    assertRejected(() => supportValidator.validateMessage('m'.repeat(3001)));
  });
});
