const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { serializeUser, hashValue, compareConstantTime } = require('../shared/helpers');
const { shiftDate, trendBetween } = require('../shared/anxiety-features');

describe('serializeUser', () => {
  test('elimina el hash de la contraseña y los contadores de bloqueo', () => {
    // Arrange
    const dbUser = { id: 1, username: 'ana', password_hash: 'x', login_attempts: 3, locked_until: 'y', profile_data: '{"carrera":"Psicología"}' };
    // Act
    const user = serializeUser(dbUser);
    // Assert
    assert.deepEqual(user, { id: 1, username: 'ana', profile_data: { carrera: 'Psicología' } });
  });

  test('devuelve un perfil vacío si profile_data está corrupto', () => {
    assert.deepEqual(serializeUser({ id: 1, profile_data: '{roto' }).profile_data, {});
  });

  test('devuelve null si no hay usuario', () => {
    assert.equal(serializeUser(null), null);
  });
});

describe('compareConstantTime', () => {
  const stored = hashValue('token-secreto');

  const cases = [
    ['el token correcto', 'token-secreto', true],
    ['un token distinto', 'token-falso', false],
    ['un valor que no es texto', undefined, false]
  ];

  for (const [name, input, expected] of cases) {
    test(`devuelve ${expected} para ${name}`, () => {
      assert.equal(compareConstantTime(input, stored), expected);
    });
  }
});

describe('shiftDate', () => {
  const cases = [
    ['cruza el cambio de año', '2026-12-25', 14, '2027-01-08'],
    ['retrocede a febrero', '2026-03-01', -1, '2026-02-28'],
    ['respeta años bisiestos', '2028-02-28', 1, '2028-02-29']
  ];

  for (const [name, date, days, expected] of cases) {
    test(`${name}: ${date} ${days >= 0 ? '+' : '−'} ${Math.abs(days)} = ${expected}`, () => {
      assert.equal(shiftDate(date, days), expected);
    });
  }
});

describe('trendBetween (tendencia de ansiedad, umbral de 3 puntos)', () => {
  const cases = [
    ['sube', 60, 50],
    ['baja', 40, 50],
    ['estable', 52, 50],
    ['sube', 53, 50] // exactamente el umbral
  ];

  for (const [direction, current, previous] of cases) {
    test(`${previous} → ${current} se clasifica como "${direction}"`, () => {
      const trend = trendBetween({ ansiedad_predicha: current }, { ansiedad_predicha: previous });
      assert.equal(trend.direction, direction);
      assert.equal(trend.delta, current - previous);
    });
  }

  test('sin puntaje anterior no hay tendencia', () => {
    assert.equal(trendBetween({ ansiedad_predicha: 51 }, null), null);
  });
});
