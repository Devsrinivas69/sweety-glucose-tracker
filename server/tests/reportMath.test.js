import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeReadings } from '../src/utils/reportMath.js';

test('calculates high, low, average to one decimal and count', () => {
  assert.deepEqual(summarizeReadings([{ value: 100 }, { value: 121 }, { value: 140 }]), {
    highest: 140, lowest: 100, average: 120.3, count: 3
  });
});

test('returns null metrics for an empty period', () => {
  assert.deepEqual(summarizeReadings([]), { highest: null, lowest: null, average: null, count: 0 });
});
