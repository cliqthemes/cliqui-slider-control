import type { CuiSliderOptions, CuiSlider } from './index.js';

export function registerJQueryPlugin(jQuery: any): void;
export { CuiSlider };

declare global {
  interface JQuery {
    cuiSlider(options?: CuiSliderOptions): JQuery;
    cuiSlider(method: 'getValue'): number | [number, number];
    cuiSlider(method: 'setValue', value: number | [number, number]): JQuery;
    cuiSlider(method: string, ...args: any[]): any;
  }
}
