const assert = require('node:assert/strict');
const ValidationError = require('../../exceptions/ValidationError');

// Verifica que la regla de negocio rechace la entrada con un error de validación
// (HTTP 400). No se compara el texto del mensaje: si cambia la redacción, la
// prueba no debe fallar.
function assertRejected(action) {
  assert.throws(action, (error) => {
    assert.ok(error instanceof ValidationError, `se esperaba ValidationError y llegó ${error.name}`);
    assert.equal(error.statusCode, 400);
    return true;
  });
}

module.exports = { assertRejected };
