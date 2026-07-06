/**
 * Entry point for the UMD/browser-global build only (dist/cui-slider.umd.cjs).
 * `window.CuiSlider` is the constructor directly, and the jQuery bridge
 * auto-registers as `$.fn.cuiSlider` if jQuery is already on the page —
 * usable without a bundler or ES modules:
 *
 *   <script src="jquery.js"></script>   <!-- optional -->
 *   <script src="cui-slider.umd.cjs"></script>
 *   <script>
 *     const slider = new CuiSlider('#my-input', { min: 0, max: 100 });
 *     // or, with jQuery: $('#my-input').cuiSlider({ min: 0, max: 100 });
 *   </script>
 */
import { CuiSlider } from './core/CuiSlider.js';
import { registerJQueryPlugin } from './jquery/index.js';

if (typeof window !== 'undefined' && (window.jQuery || window.$)) {
  registerJQueryPlugin(window.jQuery || window.$);
}

export default CuiSlider;
