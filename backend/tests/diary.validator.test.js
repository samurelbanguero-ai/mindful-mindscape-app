const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const diaryValidator = require('../validators/diary.validator');
const { assertRejected } = require('./support/assertions');

const VALID_ENTRY = { date: '2026-11-20', mood: 'calma', intensity: 6, note: 'Buen día' };

describe('DiaryValidator.validateEntry', () => {
  test('acepta una entrada válida del diario', () => {
    assert.doesNotThrow(() => diaryValidator.validateEntry(VALID_ENTRY));
  });

  test('acepta los valores límite de intensidad 1 y 10', () => {
    assert.doesNotThrow(() => diaryValidator.validateEntry({ ...VALID_ENTRY, intensity: 1 }));
    assert.doesNotThrow(() => diaryValidator.validateEntry({ ...VALID_ENTRY, intensity: 10 }));
  });

  const invalidEntries = [
    ['sin fecha', { date: undefined }],
    ['sin emoción', { mood: '' }],
    ['con fecha en formato DD/MM/AAAA', { date: '20/11/2026' }],
    ['con intensidad 0 (límite inferior − 1)', { intensity: 0 }],
    ['con intensidad 11 (límite superior + 1)', { intensity: 11 }],
    ['con intensidad no numérica', { intensity: 'alta' }],
    ['con emoción de más de 30 caracteres', { mood: 'm'.repeat(31) }],
    ['con nota de 3001 caracteres', { note: 'a'.repeat(3001) }]
  ];

  for (const [rule, change] of invalidEntries) {
    test(`rechaza una entrada ${rule}`, () => {
      assertRejected(() => diaryValidator.validateEntry({ ...VALID_ENTRY, ...change }));
    });
  }
});

describe('DiaryValidator.validateUpdate', () => {
  test('permite actualizar solo la intensidad', () => {
    assert.doesNotThrow(() => diaryValidator.validateUpdate({ intensity: 3 }));
  });

  const invalidUpdates = [
    ['una emoción que no es texto', { mood: 42 }],
    ['una intensidad de 11', { intensity: 11 }],
    ['una nota de 3001 caracteres', { note: 'a'.repeat(3001) }]
  ];

  for (const [rule, change] of invalidUpdates) {
    test(`rechaza ${rule}`, () => {
      assertRejected(() => diaryValidator.validateUpdate(change));
    });
  }
});
