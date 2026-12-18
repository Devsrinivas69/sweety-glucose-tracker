import { isRealDateString } from './dates.js';

export const READING_SLOTS = Object.freeze([
  'morning', 'after_breakfast', 'after_lunch', 'after_dinner'
]);

export const SLOT_LABELS = Object.freeze({
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner'
});

export function validateReadingInput({ date, slot, value }, today) {
  const errors = {};
  if (!Number.isInteger(value)) errors.value = 'Value must be a whole number between 40 and 600 mg/dl.';
  else if (value < 40 || value > 600) errors.value = 'Value must be between 40 and 600 mg/dl.';
  if (!date) errors.date = 'Please select a date.';
  else if (!isRealDateString(date)) errors.date = 'Please select a valid date.';
  else if (date > today) errors.date = 'Date cannot be in the future.';
  if (!READING_SLOTS.includes(slot)) errors.slot = 'Please select a valid time slot.';
  return errors;
}

export function validateReadingPayload(payload, today) {
  const value = Number(payload?.value);
  const normalized = { date: payload?.date, slot: payload?.slot, value };
  const errors = validateReadingInput(normalized, today);
  if (payload?.value === undefined || payload?.value === null || payload?.value === '') {
    errors.value = 'Please enter a glucose value.';
  }
  return { errors, value, date: normalized.date, slot: normalized.slot };
}
