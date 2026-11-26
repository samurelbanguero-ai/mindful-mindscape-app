const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const postValidator = require('../validators/post.validator');
const { VALID_REACTIONS } = require('../shared/constants');
const { assertRejected } = require('./support/assertions');

describe('PostValidator.validatePost', () => {
  test('acepta el texto en "body" o en "content"', () => {
    assert.doesNotThrow(() => postValidator.validatePost({ title: 'Hola', body: 'Hoy me sentí mejor' }));
    assert.doesNotThrow(() => postValidator.validatePost({ title: 'Hola', content: 'Hoy me sentí mejor' }));
  });

  const invalidPosts = [
    ['vacía o solo con espacios', { title: 'Hola', body: '   ' }],
    ['con título de 201 caracteres', { title: 't'.repeat(201), body: 'ok' }],
    ['con cuerpo de 5001 caracteres', { body: 'b'.repeat(5001) }],
    ['con contenido que no es texto', { body: { html: '<b>x</b>' } }]
  ];

  for (const [rule, post] of invalidPosts) {
    test(`rechaza una publicación ${rule}`, () => {
      assertRejected(() => postValidator.validatePost(post));
    });
  }
});

describe('PostValidator.validateReply', () => {
  test('acepta un comentario de 1000 caracteres (límite exacto)', () => {
    assert.doesNotThrow(() => postValidator.validateReply({ content: 'c'.repeat(1000) }));
  });

  const invalidReplies = [
    ['vacío', { content: '  ' }],
    ['de 1001 caracteres', { content: 'c'.repeat(1001) }],
    ['que no es texto', { content: ['hola'] }]
  ];

  for (const [rule, reply] of invalidReplies) {
    test(`rechaza un comentario ${rule}`, () => {
      assertRejected(() => postValidator.validateReply(reply));
    });
  }
});

describe('PostValidator.validateReaction', () => {
  for (const reaction of VALID_REACTIONS) {
    test(`acepta la reacción ${reaction}`, () => {
      assert.doesNotThrow(() => postValidator.validateReaction(reaction));
    });
  }

  test('rechaza una reacción fuera del catálogo', () => {
    assertRejected(() => postValidator.validateReaction('👎'));
  });

  test('rechaza una reacción vacía', () => {
    assertRejected(() => postValidator.validateReaction(''));
  });
});
