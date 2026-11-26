const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const authDTO = require('../dto/auth.dto');
const diaryDTO = require('../dto/diary.dto');
const supportDTO = require('../dto/support.dto');

describe('AuthDTO', () => {
  test('toResponse devuelve el token y el usuario sin hash de contraseña', () => {
    const response = authDTO.toResponse({ id: 7, username: 'ana', password_hash: 'secreto' }, 'jwt.abc');

    assert.equal(response.accessToken, 'jwt.abc');
    assert.equal(response.user.username, 'ana');
    assert.equal('password_hash' in response.user, false);
  });

  test('toUserResponse envuelve al usuario serializado', () => {
    assert.deepEqual(authDTO.toUserResponse({ id: 7, password_hash: 'x' }), { user: { id: 7, profile_data: {} } });
  });
});

describe('DiaryDTO', () => {
  const situationCases = [
    ['un JSON válido', '["estudio","familia"]', ['estudio', 'familia']],
    ['un JSON corrupto', '[roto', []],
    ['un arreglo', ['sueño'], ['sueño']],
    ['un valor vacío', null, []]
  ];

  for (const [name, stored, expected] of situationCases) {
    test(`toResponse normaliza las situaciones guardadas como ${name}`, () => {
      assert.deepEqual(diaryDTO.toResponse({ id: 1, situations: stored }).situations, expected);
    });
  }

  test('toResponse devuelve null para una entrada inexistente', () => {
    assert.equal(diaryDTO.toResponse(null), null);
  });

  test('toCollectionResponse transforma cada entrada', () => {
    const { entries } = diaryDTO.toCollectionResponse([{ id: 1 }, { id: 2 }]);
    assert.deepEqual(entries.map(e => e.id), [1, 2]);
  });
});

describe('SupportDTO', () => {
  test('toRequestResponse arma la solicitud sin exponer campos internos', () => {
    const response = supportDTO.toRequestResponse(
      { id: 3, user_id: 7, status: 'pendiente', share_journal: 1 },
      [{ id: 10, request_id: 3, sender_id: 7, message: 'Hola', extra: 'oculto' }],
      [{ id: 1, mood: 'ansiedad', situations: '["exámenes"]' }]
    );

    assert.equal(response.request.status, 'pendiente');
    assert.equal('extra' in response.messages[0], false);
    assert.deepEqual(response.journal_entries[0].situations, ['exámenes']);
  });
});
