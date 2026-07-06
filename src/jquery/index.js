import { CuiSlider } from '../core/CuiSlider.js';

const DATA_KEY = 'cuiSlider';

/**
 * Registers `$.fn.cuiSlider(...)` on the given jQuery instance. Call this
 * explicitly if you're bundling jQuery yourself:
 *
 *   import $ from 'jquery';
 *   import { registerJQueryPlugin } from '@cliqthemes/cliq-slider-control/jquery';
 *   registerJQueryPlugin($);
 *
 * If jQuery is already on `window` (plain <script> tag usage), importing
 * this module is enough on its own — see the auto-registration below.
 */
export function registerJQueryPlugin($) {
  if (!$ || !$.fn || $.fn.cuiSlider) return;

  $.fn.cuiSlider = function cuiSliderPlugin(optionsOrMethod, ...args) {
    if (typeof optionsOrMethod === 'string') {
      const methodName = optionsOrMethod;
      let result = this;
      this.each(function () {
        const instance = $.data(this, DATA_KEY);
        if (!instance) {
          console.error(`cuiSlider: cannot call '${methodName}' before initialization`);
          return;
        }
        if (methodName.startsWith('_') || typeof instance[methodName] !== 'function') {
          console.error(`cuiSlider: no such method '${methodName}'`);
          return;
        }
        const value = instance[methodName](...args);
        if (value !== undefined && value !== instance) result = value;
      });
      return result;
    }

    return this.each(function () {
      const existing = $.data(this, DATA_KEY);
      if (existing) existing.setOption(optionsOrMethod);
      else $.data(this, DATA_KEY, new CuiSlider(this, optionsOrMethod));
    });
  };
}

if (typeof window !== 'undefined' && (window.jQuery || window.$)) {
  registerJQueryPlugin(window.jQuery || window.$);
}

export { CuiSlider };
