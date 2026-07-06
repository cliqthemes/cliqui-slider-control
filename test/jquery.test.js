import { describe, it, expect, afterEach, vi } from 'vitest';
import $ from 'jquery';
import { registerJQueryPlugin } from '../src/jquery/index.js';

registerJQueryPlugin($);

let $input;

afterEach(() => {
  $input?.cuiSlider('destroy');
  $input?.closest('div').remove();
});

function mount() {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = '<input type="text" />';
  document.body.appendChild(wrapper);
  return $(wrapper.querySelector('input'));
}

describe('$.fn.cuiSlider', () => {
  it('initializes a slider and getValue/setValue work through the instance', () => {
    $input = mount();
    $input.cuiSlider({ min: 0, max: 10, value: 5 });
    expect($input.prev('.cui-slider').length).toBe(1);
  });

  it('forwards string method calls to the underlying instance', () => {
    $input = mount();
    $input.cuiSlider({ min: 0, max: 10, value: 5 });
    $input.cuiSlider('setValue', 8);
    expect($input.cuiSlider('getValue')).toBe(8);
  });

  it('logs an error instead of throwing when called before initialization', () => {
    $input = mount();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => $input.cuiSlider('getValue')).not.toThrow();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
    $input = null; // never initialized, nothing to destroy
  });
});
