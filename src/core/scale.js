/**
 * Value <-> percentage conversions for the two supported scales. Each scale
 * exposes `toValue(percentage, options)` and `toPercentage(value, options)`.
 *
 * When `options.ticksPositions` is set, ticks are spaced non-uniformly along
 * the track (matching wherever the caller placed them) and both directions
 * interpolate piecewise-linearly between the two bracketing ticks instead of
 * using a uniform min..max mapping.
 */

function tickBracket(ticks, percentage) {
  for (let i = 1; i < ticks.length; i += 1) {
    if (percentage <= ticks[i]) return i;
  }
  return -1;
}

export const linearScale = {
  toValue(percentage, { min, max, step, ticks, ticksPositions }) {
    let value;
    if (ticksPositions.length > 0) {
      const i = tickBracket(ticksPositions, percentage);
      if (i === -1) {
        value = min + (percentage / 100) * (max - min);
      } else {
        const minVal = ticks[i - 1];
        const maxVal = ticks[i];
        const minPos = ticksPositions[i - 1];
        const maxPos = ticksPositions[i];
        value = minVal + ((percentage - minPos) / (maxPos - minPos)) * (maxVal - minVal);
        return clampStep(value, min, max, step, /* alreadyAbsolute */ true);
      }
    } else {
      value = (percentage / 100) * (max - min);
    }
    return clampStep(value, min, max, step, false);
  },

  toPercentage(value, { min, max, ticks, ticksPositions }) {
    if (max === min) return 0;
    if (ticksPositions.length > 0) {
      const i = tickBracket(ticks, value);
      if (i > 0) {
        const minVal = ticks[i - 1];
        const maxVal = ticks[i];
        const minPos = ticksPositions[i - 1];
        const maxPos = ticksPositions[i];
        return minPos + ((value - minVal) / (maxVal - minVal)) * (maxPos - minPos);
      }
    }
    return (100 * (value - min)) / (max - min);
  },
};

export const logarithmicScale = {
  toValue(percentage, { min, max, step }) {
    const minLog = min === 0 ? 0 : Math.log(min);
    const maxLog = Math.log(max);
    const raw = Math.exp(minLog + ((maxLog - minLog) * percentage) / 100);
    if (Math.round(raw) === max) return max;
    return clampStep(raw, min, max, step, true);
  },

  toPercentage(value, { min, max }) {
    if (max === min) return 0;
    const maxLog = Math.log(max);
    const minLog = min === 0 ? 0 : Math.log(min);
    const valueLog = value === 0 ? 0 : Math.log(value);
    return (100 * (valueLog - minLog)) / (maxLog - minLog);
  },
};

function clampStep(value, min, max, step, alreadyAbsolute) {
  const snapped = (alreadyAbsolute ? 0 : min) + Math.round(value / step) * step;
  if (snapped < min) return min;
  if (snapped > max) return max;
  return snapped;
}

export function getScale(name) {
  return name === 'logarithmic' ? logarithmicScale : linearScale;
}
