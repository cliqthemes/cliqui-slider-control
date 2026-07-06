import { describe, it, expect, afterEach } from 'vitest';
import { CuiSlider } from '../src/core/CuiSlider.js';

let input;
let slider;

function mountInput() {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = '<input type="text" />';
  document.body.appendChild(wrapper);
  return wrapper.querySelector('input');
}

afterEach(() => {
  slider?.destroy();
  input?.closest('div')?.remove();
});

describe('CuiSlider: layout math (horizontal, single value)', () => {
  it('positions the handle and fills the "before" selection at the right percentage', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 200, value: 50 }); // 25%
    const handle1 = slider.getElement().querySelector('.cui-slider-handle-min');
    const selection = slider.getElement().querySelector('.cui-slider-selection');
    expect(handle1.style.left).toBe('25%');
    expect(selection.style.left).toBe('0%');
    expect(selection.style.width).toBe('25%');
  });

  it('fills the "after" side instead when selection is "after"', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 200, value: 50, selection: 'after' });
    const selection = slider.getElement().querySelector('.cui-slider-selection');
    // handle at 25%, selection fills from there to 100% => low=25, width=75
    expect(selection.style.left).toBe('25%');
    expect(selection.style.width).toBe('75%');
  });

  it('updates handle position after setValue', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 200, value: 0 });
    slider.setValue(100); // 50%
    const handle1 = slider.getElement().querySelector('.cui-slider-handle-min');
    expect(handle1.style.left).toBe('50%');
  });
});

describe('CuiSlider: layout math (horizontal, range)', () => {
  it('positions both handles and the selection band between them', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 100, value: [20, 80] });
    const handle1 = slider.getElement().querySelector('.cui-slider-handle-min');
    const handle2 = slider.getElement().querySelector('.cui-slider-handle-max');
    const selection = slider.getElement().querySelector('.cui-slider-selection');
    expect(handle1.style.left).toBe('20%');
    expect(handle2.style.left).toBe('80%');
    expect(selection.style.left).toBe('20%');
    expect(selection.style.width).toBe('60%');
  });
});

describe('CuiSlider: layout math (vertical)', () => {
  it('positions the handle using top instead of left', () => {
    input = mountInput();
    slider = new CuiSlider(input, { orientation: 'vertical', min: 0, max: 200, value: 50 });
    const handle1 = slider.getElement().querySelector('.cui-slider-handle-min');
    expect(handle1.style.top).toBe('25%');
    expect(handle1.style.left).toBe('');
    expect(slider.getElement().classList.contains('cui-slider-vertical')).toBe(true);
  });
});

describe('CuiSlider: layout math (reversed)', () => {
  it('flips the percentage so the handle sits at (100 - normal%)', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 200, value: 50, reversed: true }); // normally 25%
    const handle1 = slider.getElement().querySelector('.cui-slider-handle-min');
    expect(handle1.style.left).toBe('75%');
  });
});

describe('CuiSlider: layout math (ticks)', () => {
  it('places each tick at its proportional percentage along the track', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 100, value: 0, ticks: [0, 25, 50, 75, 100] });
    const ticks = slider.getElement().querySelectorAll('.cui-slider-tick');
    expect([...ticks].map((t) => t.style.left)).toEqual(['0%', '25%', '50%', '75%', '100%']);
  });

  it('marks ticks within the filled selection as in-selection', () => {
    input = mountInput();
    slider = new CuiSlider(input, { min: 0, max: 100, value: 50, ticks: [0, 25, 50, 75, 100] });
    const ticks = [...slider.getElement().querySelectorAll('.cui-slider-tick')];
    // selection = "before" (default), fills [0, 50] -> ticks at 0/25/50 are in-selection
    expect(ticks.map((t) => t.classList.contains('cui-in-selection'))).toEqual([true, true, true, false, false]);
  });
});
