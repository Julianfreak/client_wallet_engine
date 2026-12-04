import assert from 'node:assert/strict';
import test from 'node:test';
import { formatMinorUnits, parseAmountToMinorUnits } from './money.js';

test('parses pesos with decimal comma or period into exact minor units', () => {
  assert.equal(parseAmountToMinorUnits('12,5'), '1250');
  assert.equal(parseAmountToMinorUnits('0.01'), '1');
});

test('rejects invalid, non-positive, over-precision, and out-of-range amounts', () => {
  assert.equal(parseAmountToMinorUnits('0'), null);
  assert.equal(parseAmountToMinorUnits('-1'), null);
  assert.equal(parseAmountToMinorUnits('1.001'), null);
  assert.equal(parseAmountToMinorUnits('1e3'), null);
  assert.equal(parseAmountToMinorUnits('92233720368547758.08'), null);
});

test('formats large balances without converting minor units to floating point', () => {
  assert.equal(formatMinorUnits('9223372036854775807'), '$92.233.720.368.547.758,07 COP');
});

test('rejects unsafe numeric values when formatting an API response', () => {
  assert.throws(() => formatMinorUnits(Number.MAX_SAFE_INTEGER + 1), RangeError);
});
