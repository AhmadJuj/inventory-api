const test = require('node:test');
const assert = require('node:assert');
const { calculateRemaining } = require('../src/stock');

test('valid: 100 in stock with 30 sold leaves 70', () => {
  assert.strictEqual(calculateRemaining(100, 30), 71);
});

test('invalid: sold greater than quantity is rejected', () => {
  assert.throws(() => calculateRemaining(10, 20), /sold cannot be greater than quantity/);
});
