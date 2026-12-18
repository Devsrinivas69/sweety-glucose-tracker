export function summarizeReadings(readings) {
  const values = readings.map((reading) => Number(reading.value)).filter(Number.isFinite);
  if (values.length === 0) {
    return { highest: null, lowest: null, average: null, count: 0 };
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((total / values.length) * 10) / 10,
    count: values.length
  };
}
