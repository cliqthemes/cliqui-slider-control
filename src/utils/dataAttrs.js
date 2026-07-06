/**
 * Reads `data-slider-<option>` attributes off an element, e.g.
 * `data-slider-min="0"` -> { min: 0 }. Values are JSON-parsed when possible
 * (so `data-slider-ticks="[0,1,2]"` becomes an array), falling back to the
 * raw string otherwise.
 */
export function readDataAttr(el, optionName) {
  const attr = `data-slider-${optionName.replace(/_/g, '-')}`;
  const raw = el.getAttribute(attr);
  if (raw == null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
