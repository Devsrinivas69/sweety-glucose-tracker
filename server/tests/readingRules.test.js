import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReadingPayload } from '../src/utils/readingRules.js';

const today = '2026-12-18';

test('accepts a valid reading', () => {
  const result = validateReadingPayload({ date: today, slot: 'morning', value: 105 }, today);
  assert.deepEqual(result.errors, {});
  assert.equal(result.value, 105);
});

test('requires a glucose value', () => {
  const result = validateReadingPayload({ date: today, slot: 'morning' }, today);
  assert.equal(result.errors.value, 'Please enter a glucose value.');
});

test('rejects decimals and values outside 40–600', () => {
  for (const value of [39, 601, 80.5]) {
    const result = validateReadingPayload({ date: today, slot: 'morning', value }, today);
    assert.match(result.errors.value, /40 and 600|between 40 and 600/);
  }
});

test('rejects a future date and an unsupported slot', () => {
  const result = validateReadingPayload({ date: '2026-12-19', slot: 'night', value: 100 }, today);
  assert.equal(result.errors.date, 'Date cannot be in the future.');
  assert.equal(result.errors.slot, 'Please select a valid time slot.');
});
