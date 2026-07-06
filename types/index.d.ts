export type CuiSliderValue = number | [number, number];
export type CuiSliderTheme = 'light' | 'dark' | 'auto';

export interface RangeHighlight {
  start: number;
  end: number;
  class?: string;
}

export interface CuiSliderOptions {
  id?: string;
  theme?: CuiSliderTheme;
  min?: number;
  max?: number;
  step?: number;
  precision?: number | null;
  orientation?: 'horizontal' | 'vertical';
  value?: CuiSliderValue;
  range?: boolean;
  selection?: 'before' | 'after' | 'none';
  tooltip?: 'show' | 'hide' | 'always';
  tooltipSplit?: boolean;
  handle?: 'round' | 'triangle' | 'custom';
  reversed?: boolean;
  rtl?: 'auto' | boolean;
  enabled?: boolean;
  formatter?: (value: CuiSliderValue) => string;
  naturalArrowKeys?: boolean;
  ticks?: number[];
  ticksPositions?: number[];
  ticksLabels?: string[];
  ticksSnapBounds?: number;
  ticksTooltip?: boolean;
  scale?: 'linear' | 'logarithmic';
  focus?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right' | null;
  labelledby?: string | [string, string] | null;
  rangeHighlights?: RangeHighlight[];
}

export type CuiSliderEventMap = {
  slide: CuiSliderValue;
  slideStart: CuiSliderValue;
  slideStop: CuiSliderValue;
  change: { oldValue: CuiSliderValue; newValue: CuiSliderValue };
  slideEnabled: void;
  slideDisabled: void;
};

export class CuiSlider {
  constructor(target: string | Element, options?: CuiSliderOptions);

  readonly element: Element;
  readonly options: Required<CuiSliderOptions>;

  getValue(): CuiSliderValue;
  setValue(value: CuiSliderValue, triggerSlide?: boolean, triggerChange?: boolean): this;

  getOption(): Required<CuiSliderOptions>;
  getOption<K extends keyof CuiSliderOptions>(name: K): CuiSliderOptions[K];
  setOption<K extends keyof CuiSliderOptions>(name: K, value: CuiSliderOptions[K]): this;

  isEnabled(): boolean;
  enable(): this;
  disable(): this;
  toggle(): this;

  setTheme(theme: CuiSliderTheme): this;

  relayout(): this;
  getElement(): HTMLElement;
  destroy(): void;

  on<K extends keyof CuiSliderEventMap>(event: K, handler: (payload: CuiSliderEventMap[K]) => void): this;
  off<K extends keyof CuiSliderEventMap>(event: K, handler: (payload: CuiSliderEventMap[K]) => void): this;
}

export default CuiSlider;
