import test from 'node:test';
import assert from 'node:assert/strict';
import { nextCartQuantity } from '../lib/cart.mjs';
import { normalizeWhatsAppNumber } from '../lib/phone.mjs';

test('repeated add increments by step from MOQ', () => {
  assert.equal(nextCartQuantity(100, 100, 25), 125);
  assert.equal(nextCartQuantity(125, 100, 25), 150);
});

test('cart quantity normalizes invalid and below-MOQ values', () => {
  assert.equal(nextCartQuantity(75, 100, 25), 125);
  assert.equal(nextCartQuantity(0, 1, 1), 2);
});

test('Pakistani local numbers become international WhatsApp numbers', () => {
  assert.equal(normalizeWhatsAppNumber('0300 1234567'), '923001234567');
  assert.equal(normalizeWhatsAppNumber('+92 300 1234567'), '923001234567');
  assert.equal(normalizeWhatsAppNumber('0092 300 1234567'), '923001234567');
});
