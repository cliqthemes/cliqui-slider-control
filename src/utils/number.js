/** Number of digits after the decimal point, e.g. 0.25 -> 2, 5 -> 0, 1e-3 -> 3. */
export function decimalPlaces(value) {
  const match = String(value).match(/(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/);
  if (!match) return 0;
  return Math.max(0, (match[1] ? match[1].length : 0) - (match[2] ? Number(match[2]) : 0));
}

export function toFixedNumber(value, precision) {
  return Number(value.toFixed(precision));
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
