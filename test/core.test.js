import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CuiSlider } from '../src/core/CuiSlider.js';

let input;
let slider;

function mountInput(html = '<input type="text" />') {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);
  return wrapper.querySelector('input');
}

afterEach(() => {
  slider?.destroy();
  input?.closest('div')?.remove();
});

describe('CuiSlider: single value', () => {
  beforeEach(() => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 10, step: 1, value: 5 });
  });

  it('initializes with the default value and hides the original input', () => {
    expect(slider.getValue()).toBe(5);
    expect(input.style.display).toBe('none');
  });

  it('setValue updates the value and syncs the input element', () => {
    slider.setValue(7);
    expect(slider.getValue()).toBe(7);
    expect(input.value).toBe('7');
  });

  it('clamps values to [min, max]', () => {
    slider.setValue(999);
    expect(slider.getValue()).toBe(10);
    slider.setValue(-5);
    expect(slider.getValue()).toBe(0);
  });

  it('does not force step-snapping on a direct setValue call (only precision)', () => {
    // Step-quantization happens during drag/keyboard interaction (via the
    // scale's percentage->value conversion); a direct setValue(3) should
    // set exactly 3, matching bootstrap-slider's actual behavior.
    slider.destroy();
    slider = new CuiSlider(input, { min: 0, max: 10, step: 2, value: 0 });
    slider.setValue(3);
    expect(slider.getValue()).toBe(3);
  });

  it('emits a change event only when the value actually changes', () => {
    const onChange = vi.fn();
    slider.on('change', onChange);
    slider.setValue(5, false, true); // same as current default value
    expect(onChange).not.toHaveBeenCalled();
    slider.setValue(8, false, true);
    expect(onChange).toHaveBeenCalledWith({ oldValue: 5, newValue: 8 });
  });

  it('applies a custom formatter to the tooltip text', () => {
    slider.destroy();
    slider = new CuiSlider(input, { value: 5, formatter: (v) => `${v}%` });
    expect(slider.getElement().querySelector('.cui-tooltip-main .cui-tooltip-inner').textContent).toBe('5%');
  });
});

describe('CuiSlider: range mode', () => {
  it('accepts an array value and enables range mode automatically', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 100, value: [20, 80] });
    expect(slider.getOption('range')).toBe(true);
    expect(slider.getValue()).toEqual([20, 80]);
  });

  it('keeps both handles clamped independently within [min, max]', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 100, value: [20, 80] });
    slider.setValue([-10, 200]);
    expect(slider.getValue()).toEqual([0, 100]);
  });

  it('does not call a range-only formatter with a bare number when tooltipSplit is off (regression)', () => {
    input = mountInput();
    const formatter = (v) => {
      const [low, high] = v; // throws if v is ever a scalar
      return `$${low} - $${high}`;
    };
    expect(() => {
      slider = new CuiSlider(input, { min: 0, max: 500000, value: [2360, 456000], formatter });
    }).not.toThrow();
    expect(slider.getElement().querySelector('.cui-tooltip-main .cui-tooltip-inner').textContent).toBe('$2360 - $456000');
  });
});

describe('CuiSlider: data-slider-* attributes', () => {
  it('reads options from data attributes when not passed in JS', () => {
    input = mountInput('<input type="text" data-slider-min="10" data-slider-max="50" data-slider-value="30" />');
    slider = new CuiSlider(input);
    expect(slider.getOption('min')).toBe(10);
    expect(slider.getOption('max')).toBe(50);
    expect(slider.getValue()).toBe(30);
  });

  it('lets explicit JS options override data attributes', () => {
    input = mountInput('<input type="text" data-slider-min="10" />');
    slider = new CuiSlider(input, { min: 2 });
    expect(slider.getOption('min')).toBe(2);
  });
});

describe('CuiSlider: enable/disable', () => {
  it('toggles the disabled class and tabindex', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5 });
    slider.disable();
    expect(slider.isEnabled()).toBe(false);
    expect(slider.getElement().classList.contains('cui-slider-disabled')).toBe(true);
    expect(slider.getElement().querySelector('.cui-slider-handle-min').hasAttribute('tabindex')).toBe(false);

    slider.enable();
    expect(slider.isEnabled()).toBe(true);
    expect(slider.getElement().classList.contains('cui-slider-disabled')).toBe(false);
  });

  it('emits slideDisabled/slideEnabled', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5 });
    const onDisabled = vi.fn();
    const onEnabled = vi.fn();
    slider.on('slideDisabled', onDisabled);
    slider.on('slideEnabled', onEnabled);
    slider.disable();
    slider.enable();
    expect(onDisabled).toHaveBeenCalledTimes(1);
    expect(onEnabled).toHaveBeenCalledTimes(1);
  });
});

describe('CuiSlider: keyboard', () => {
  it('ArrowRight/ArrowUp increments by step, ArrowLeft/ArrowDown decrements', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 10, step: 1, value: 5 });
    const handle = slider.getElement().querySelector('.cui-slider-handle-min');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(slider.getValue()).toBe(6);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(slider.getValue()).toBe(5);
  });

  it('does nothing when disabled', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 10, value: 5 });
    slider.disable();
    const handle = slider.getElement().querySelector('.cui-slider-handle-min');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(slider.getValue()).toBe(5);
  });

  it('steps by the configured step size, not just by 1', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 10, step: 2, value: 4 });
    const handle = slider.getElement().querySelector('.cui-slider-handle-min');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(slider.getValue()).toBe(6);
  });
});

describe('CuiSlider: ticks', () => {
  it('derives min/max from the ticks array when ticks are provided', () => {
    input = mountInput();
    slider = new CuiSlider(input, { ticks: [0, 25, 50, 75, 100], value: 50 });
    expect(slider.getOption('min')).toBe(0);
    expect(slider.getOption('max')).toBe(100);
    expect(slider.getElement().querySelectorAll('.cui-slider-tick')).toHaveLength(5);
  });
});

describe('CuiSlider: destroy/refresh', () => {
  it('removes its DOM and restores the original input on destroy', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5 });
    const root = slider.getElement();
    expect(document.body.contains(root)).toBe(true);
    slider.destroy();
    expect(document.body.contains(root)).toBe(false);
    expect(input.style.display).not.toBe('none');
    slider = null; // already destroyed, skip afterEach double-destroy
  });

  it('relayout recomputes size/offset without throwing', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5 });
    expect(() => slider.relayout()).not.toThrow();
  });
});

describe('CuiSlider: theme', () => {
  it('defaults to light and can be switched at runtime', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5 });
    expect(slider.getElement().dataset.theme).toBe('light');
    slider.setTheme('dark');
    expect(slider.getElement().dataset.theme).toBe('dark');
  });
});

describe('CuiSlider: className', () => {
  it('adds custom class(es) to the root element for scoped CSS overrides', () => {
    input = mountInput();
    slider = new CuiSlider(input, { value: 5, className: 'my-slider extra-class' });
    expect(slider.getElement().classList.contains('my-slider')).toBe(true);
    expect(slider.getElement().classList.contains('extra-class')).toBe(true);
  });
});

describe('CuiSlider: tick labels', () => {
  it('sizes each label to an even share of the track and does not force absolute positioning by default', () => {
    input = mountInput();
    slider = new CuiSlider(input, {
      min: 0,
      max: 100,
      value: 50,
      ticks: [0, 25, 50, 75, 100],
      ticksLabels: ['Poor', 'Fair', 'Okay', 'Good', 'Great'],
    });
    const labels = [...slider.getElement().querySelectorAll('.cui-slider-tick-label')];
    expect(labels).toHaveLength(5);
    // default (no explicit ticksPositions): normal flow, not absolutely positioned
    for (const label of labels) {
      expect(label.style.position).not.toBe('absolute');
      expect(label.style.width).not.toBe('');
    }
  });
});
