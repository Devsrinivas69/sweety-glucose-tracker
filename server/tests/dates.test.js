import test from 'node:test';
import assert from 'node:assert/strict';
import { getReportRanges, isRealDateString } from '../src/utils/dates.js';

test('builds daily, month-to-date and previous-month ranges across year boundaries', () => {
  assert.deepEqual(getReportRanges('2026-01-15'), {
    daily: { from: '2026-01-15', to: '2026-01-15' },
    monthToDate: { from: '2026-01-01', to: '2026-01-15' },
    monthly: { from: '2025-12-01', to: '2025-12-31' }
  });
});

test('rejects impossible dates', () => {
  assert.equal(isRealDateString('2026-02-30'), false);
  assert.equal(isRealDateString('2026-02-28'), true);
});
