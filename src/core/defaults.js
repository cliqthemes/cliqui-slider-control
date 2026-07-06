export const defaultOptions = {
  id: '',
  theme: 'light', // 'light' | 'dark' | 'auto'
  className: '', // extra class(es) on the root element, for scoping instance-specific CSS
  min: 0,
  max: 10,
  step: 1,
  precision: null,
  orientation: 'horizontal', // 'horizontal' | 'vertical'
  value: 5,
  range: false,
  selection: 'before', // 'before' | 'after' | 'none'
  tooltip: 'show', // 'show' | 'hide' | 'always'
  tooltipSplit: false,
  handle: 'round', // 'round' | 'triangle' | 'custom'
  reversed: false,
  rtl: 'auto', // 'auto' | true | false
  enabled: true,
  formatter: (value) => (Array.isArray(value) ? `${value[0]} : ${value[1]}` : String(value)),
  naturalArrowKeys: false,
  ticks: [],
  ticksPositions: [],
  ticksLabels: [],
  ticksSnapBounds: 0,
  ticksTooltip: false,
  scale: 'linear', // 'linear' | 'logarithmic'
  focus: false,
  tooltipPosition: null,
  labelledby: null,
  rangeHighlights: [],
};

/** data-slider-* attribute names use snake_case; map to our camelCase option keys. */
export const OPTION_ATTR_NAMES = {
  id: 'id',
  theme: 'theme',
  min: 'min',
  max: 'max',
  step: 'step',
  precision: 'precision',
  orientation: 'orientation',
  value: 'value',
  range: 'range',
  selection: 'selection',
  tooltip: 'tooltip',
  tooltipSplit: 'tooltip_split',
  handle: 'handle',
  reversed: 'reversed',
  rtl: 'rtl',
  enabled: 'enabled',
  naturalArrowKeys: 'natural_arrow_keys',
  ticks: 'ticks',
  ticksPositions: 'ticks_positions',
  ticksLabels: 'ticks_labels',
  ticksSnapBounds: 'ticks_snap_bounds',
  ticksTooltip: 'ticks_tooltip',
  scale: 'scale',
  focus: 'focus',
  tooltipPosition: 'tooltip_position',
  labelledby: 'labelledby',
  rangeHighlights: 'range_highlights',
};
