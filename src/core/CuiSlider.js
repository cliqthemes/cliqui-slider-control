import { h, addClass, removeClass, offset as elementOffset } from '../utils/dom.js';
import { decimalPlaces, toFixedNumber, clamp } from '../utils/number.js';
import { readDataAttr } from '../utils/dataAttrs.js';
import { defaultOptions, OPTION_ATTR_NAMES } from './defaults.js';
import { getScale } from './scale.js';
import { buildSliderDom } from '../dom/build.js';

const TOUCH_CAPABLE = typeof window !== 'undefined' && ('ontouchstart' in window || (window.DocumentTouch && document instanceof window.DocumentTouch));

function resolveOptions(el, userOptions) {
  const options = {};
  for (const key of Object.keys(defaultOptions)) {
    const attrName = OPTION_ATTR_NAMES[key];
    const fromAttr = attrName ? readDataAttr(el, attrName) : undefined;
    const provided = userOptions[key];
    options[key] = provided !== undefined ? provided : fromAttr !== undefined ? fromAttr : defaultOptions[key];
  }
  if (options.rtl === 'auto') {
    options.rtl = window.getComputedStyle(el).direction === 'rtl';
  }
  options.tooltipPosition = sanitizeTooltipPosition(options.orientation, options.tooltipPosition, options.rtl);
  return options;
}

function sanitizeTooltipPosition(orientation, position, rtl) {
  if (orientation === 'vertical' && (position === 'top' || position === 'bottom')) return rtl ? 'left' : 'right';
  if (orientation === 'horizontal' && (position === 'left' || position === 'right')) return 'top';
  return position;
}

/**
 * A dependency-free range/slider control. Progressively enhances a plain
 * `<input>` (kept in the DOM, hidden, and synced so it still participates in
 * native form submission) the same way Glide upgrades a `<select>`.
 */
export class CuiSlider {
  constructor(target, userOptions = {}) {
    this.element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.element) throw new Error('CuiSlider: target element not found');

    this.options = resolveOptions(this.element, userOptions);
    this.scale = getScale(this.options.scale);
    this._listeners = new Map();
    this._state = { enabled: true, inDrag: false, over: false, dragged: 0, keyCtrl: null };

    if (Array.isArray(this.options.ticks) && this.options.ticks.length > 0) {
      this.options.max = Math.max(...this.options.ticks);
      this.options.min = Math.min(...this.options.ticks);
    }

    if (Array.isArray(this.options.value)) {
      this.options.range = true;
      this._value = [...this.options.value];
    } else if (this.options.range) {
      this._value = [this.options.value, this.options.max];
    } else {
      this._value = [this.options.value, this.options.selection === 'after' ? this.options.max : this.options.min];
    }

    this._buildDom();
    this._setupOrientation();
    this._bindEvents();

    this._state.offset = elementOffset(this.dom.root);
    this._state.size = this.dom.root[this._sizeProp];
    this.setValue(this.options.range ? this._value : this._value[0]);

    this.options.enabled ? this.enable() : this.disable();
  }

  // ------------------------------------------------------------------ dom

  _buildDom() {
    this.dom = buildSliderDom(this.options);
    this.dom.root.dataset.theme = this.options.theme;
    if (this.options.className) {
      for (const cls of this.options.className.split(/\s+/).filter(Boolean)) {
        this.dom.root.classList.add(cls);
      }
    }
    this._originalDisplay = this.element.style.display;
    this.element.parentNode.insertBefore(this.dom.root, this.element);
    this.element.style.display = 'none';

    if (!this.options.tooltipSplit) {
      addClass(this.dom.tooltipMin, 'cui-hidden');
      addClass(this.dom.tooltipMax, 'cui-hidden');
    } else {
      addClass(this.dom.tooltip, 'cui-hidden');
    }

    if (this.options.selection === 'none') {
      addClass(this.dom.trackLow, 'cui-hidden');
      addClass(this.dom.selection, 'cui-hidden');
      addClass(this.dom.trackHigh, 'cui-hidden');
    }

    if (!this.options.range) addClass(this.dom.handle2, 'cui-hidden');

    if (this.options.handle === 'triangle' || this.options.handle === 'custom') {
      addClass(this.dom.handle1, `cui-slider-handle-${this.options.handle}`);
      addClass(this.dom.handle2, `cui-slider-handle-${this.options.handle}`);
      for (const tick of this.dom.ticks) addClass(tick, `cui-slider-handle-${this.options.handle}`);
    }
  }

  _setupOrientation() {
    const { root } = this.dom;
    if (this.options.orientation === 'vertical') {
      addClass(root, 'cui-slider-vertical');
      this._stylePos = 'top';
      this._mouseProp = 'pageY';
      this._sizeProp = 'offsetHeight';
    } else {
      addClass(root, 'cui-slider-horizontal');
      this._stylePos = this.options.rtl ? 'right' : 'left';
      this._mouseProp = 'clientX';
      this._sizeProp = 'offsetWidth';
    }
    if (this.options.rtl) addClass(root, 'cui-slider-rtl');
    this._layoutTooltipPosition();
  }

  // Perpendicular-to-track placement (above/below for horizontal, left/right
  // for vertical) is a CSS concern — these classes just select which side;
  // the actual offset lives in the stylesheet. Along-track placement is set
  // separately, as a percentage, in _renderTooltips.
  _layoutTooltipPosition() {
    const tooltips = [this.dom.tooltip, this.dom.tooltipMin, this.dom.tooltipMax];
    if (this.options.orientation === 'vertical') {
      const side = this.options.tooltipPosition || (this.options.rtl ? 'left' : 'right');
      for (const tooltip of tooltips) addClass(tooltip, side);
    } else {
      addClass(tooltips[0], this.options.tooltipPosition === 'bottom' ? 'bottom' : 'top');
      addClass(tooltips[1], this.options.tooltipPosition === 'bottom' ? 'bottom' : 'top');
      addClass(tooltips[2], this.options.tooltipPosition === 'bottom' ? 'bottom' : 'top');
    }
  }

  // --------------------------------------------------------------- events

  _bindEvents() {
    this._onHandleKeydown = (index, event) => this._handleKeydown(index, event);
    this.dom.handle1.addEventListener('keydown', (e) => this._onHandleKeydown(0, e));
    this.dom.handle2.addEventListener('keydown', (e) => this._onHandleKeydown(1, e));

    this._onMousedown = (e) => this._handleMousedown(e);
    this.dom.root.addEventListener('mousedown', this._onMousedown);

    if (TOUCH_CAPABLE) {
      this._onTouchstart = (e) => this._handleTouchstart(e);
      this._onTouchmove = (e) => this._handleTouchmove(e);
      this.dom.root.addEventListener('touchstart', this._onTouchstart, { passive: true });
      this.dom.root.addEventListener('touchmove', this._onTouchmove, { passive: true });
    }

    this._onResize = () => {
      this._state.offset = elementOffset(this.dom.root);
      this._state.size = this.dom.root[this._sizeProp];
      this._render();
    };
    window.addEventListener('resize', this._onResize);

    if (this.options.tooltip === 'hide') {
      addClass(this.dom.tooltip, 'cui-hidden');
      addClass(this.dom.tooltipMin, 'cui-hidden');
      addClass(this.dom.tooltipMax, 'cui-hidden');
    } else if (this.options.tooltip === 'always') {
      this._showTooltip();
      this._alwaysShowTooltip = true;
    } else {
      this._onShowTooltip = () => this._showTooltip();
      this._onHideTooltip = () => this._hideTooltip();
      this.dom.root.addEventListener('mouseenter', this._onShowTooltip);
      this.dom.root.addEventListener('mouseleave', this._onHideTooltip);
      this.dom.handle1.addEventListener('focus', this._onShowTooltip);
      this.dom.handle1.addEventListener('blur', this._onHideTooltip);
      this.dom.handle2.addEventListener('focus', this._onShowTooltip);
      this.dom.handle2.addEventListener('blur', this._onHideTooltip);
    }
  }

  _unbindEvents() {
    window.removeEventListener('resize', this._onResize);
    this.dom.root.removeEventListener('mousedown', this._onMousedown);
    if (TOUCH_CAPABLE) {
      this.dom.root.removeEventListener('touchstart', this._onTouchstart);
      this.dom.root.removeEventListener('touchmove', this._onTouchmove);
    }
    if (this._onDocMousemove) document.removeEventListener('mousemove', this._onDocMousemove);
    if (this._onDocMouseup) document.removeEventListener('mouseup', this._onDocMouseup);
    if (this._onShowTooltip) {
      this.dom.root.removeEventListener('mouseenter', this._onShowTooltip);
      this.dom.root.removeEventListener('mouseleave', this._onHideTooltip);
      this.dom.handle1.removeEventListener('focus', this._onShowTooltip);
      this.dom.handle1.removeEventListener('blur', this._onHideTooltip);
      this.dom.handle2.removeEventListener('focus', this._onShowTooltip);
      this.dom.handle2.removeEventListener('blur', this._onHideTooltip);
    }
  }

  _handleKeydown(index, event) {
    if (!this._state.enabled) return;
    let direction;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        direction = -1;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        direction = 1;
        break;
      default:
        return;
    }
    if (this.options.naturalArrowKeys) {
      const flip =
        (this.options.orientation === 'vertical' && !this.options.reversed) ||
        (this.options.orientation === 'horizontal' && this.options.reversed);
      if (flip) direction = -direction;
    }

    const nextForIndex = this._value[index] + direction * this.options.step;
    const nextPercentage = (nextForIndex / this.options.max) * 100;
    this._state.keyCtrl = index;
    let next;
    if (this.options.range) {
      this._adjustForRangeOverlap(nextPercentage);
      next = [this._state.keyCtrl === 0 ? nextForIndex : this._value[0], this._state.keyCtrl === 1 ? nextForIndex : this._value[1]];
    } else {
      next = nextForIndex;
    }

    this._emit('slideStart', next);
    this.setValue(next, true, true);
    this._emit('slideStop', next);
    this._render();
    event.preventDefault();
    event.stopPropagation();
    this._state.keyCtrl = null;
  }

  _handleMousedown(event) {
    if (!this._state.enabled) return false;
    event.preventDefault?.();
    this._state.offset = elementOffset(this.dom.root);
    this._state.size = this.dom.root[this._sizeProp];

    const percentage = this._percentageFromEvent(event);
    if (this.options.range) {
      const distToFirst = Math.abs(this._percentage[0] - percentage);
      const distToSecond = Math.abs(this._percentage[1] - percentage);
      this._state.dragged = distToFirst < distToSecond ? 0 : 1;
      this._adjustForRangeOverlap(percentage);
    } else {
      this._state.dragged = 0;
    }
    this._percentage[this._state.dragged] = percentage;
    this._render();

    this._onDocMousemove = (e) => this._handleMousemove(e);
    this._onDocMouseup = () => this._handleMouseup();
    document.addEventListener('mousemove', this._onDocMousemove);
    document.addEventListener('mouseup', this._onDocMouseup);
    this._state.inDrag = true;

    const value = this._calculateValue();
    this._emit('slideStart', value);
    this.setValue(value, false, true);
    if (this.options.focus) (this._state.dragged === 0 ? this.dom.handle1 : this.dom.handle2).focus();
    return true;
  }

  _handleMousemove(event) {
    if (!this._state.enabled) return false;
    const percentage = this._percentageFromEvent(event);
    this._adjustForRangeOverlap(percentage);
    this._percentage[this._state.dragged] = percentage;
    this._render();
    this.setValue(this._calculateValue(true), true, true);
    return false;
  }

  _handleMouseup() {
    if (!this._state.enabled) return false;
    document.removeEventListener('mousemove', this._onDocMousemove);
    document.removeEventListener('mouseup', this._onDocMouseup);
    this._state.inDrag = false;
    if (!this._state.over) this._hideTooltip();
    const value = this._calculateValue(true);
    this._render();
    this._emit('slideStop', value);
    return false;
  }

  _handleTouchstart(event) {
    if (event.changedTouches?.length) {
      const touch = event.changedTouches[0];
      this._touchStartX = touch.pageX;
      this._touchStartY = touch.pageY;
    } else {
      this._handleMousedown(event);
    }
  }

  _handleTouchmove(event) {
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.pageX - this._touchStartX;
    const dy = touch.pageY - this._touchStartY;
    if (this._state.inDrag) return;
    const horizontalSwipe = dy >= -5 && dy <= 5 && (dx >= 15 || dx <= -15);
    const verticalSwipe = dx >= -5 && dx <= 5 && (dy >= 15 || dy <= -15);
    if ((this.options.orientation === 'vertical' && verticalSwipe) || (this.options.orientation !== 'vertical' && horizontalSwipe)) {
      this._handleMousedown(event);
    }
  }

  _percentageFromEvent(event) {
    const point = event.touches?.[0] ?? event.changedTouches?.[0] ?? event;
    let delta = point[this._mouseProp] - this._state.offset[this._stylePos];
    if (this._stylePos === 'right') delta = -delta;
    let percentage = (delta / this._state.size) * 100;
    percentage = Math.round(percentage / this._percentage[2]) * this._percentage[2];
    if (this.options.reversed) percentage = 100 - percentage;
    return clamp(percentage, 0, 100);
  }

  _adjustForRangeOverlap(percentage) {
    if (!this.options.range) return;
    const digits = Math.max(0, decimalPlaces(percentage) - 1);
    const rounded = toFixedNumber(percentage, digits);
    if (this._state.dragged === 0 && toFixedNumber(this._percentage[1], digits) < rounded) {
      this._percentage[0] = this._percentage[1];
      this._state.dragged = 1;
    } else if (this._state.dragged === 1 && toFixedNumber(this._percentage[0], digits) > rounded) {
      this._percentage[1] = this._percentage[0];
      this._state.dragged = 0;
    } else if (this._state.keyCtrl === 0 && (this._value[1] / this.options.max) * 100 < percentage) {
      this._percentage[0] = this._percentage[1];
      this._state.keyCtrl = 1;
      this.dom.handle2.focus();
    } else if (this._state.keyCtrl === 1 && (this._value[0] / this.options.max) * 100 > percentage) {
      this._percentage[1] = this._percentage[0];
      this._state.keyCtrl = 0;
      this.dom.handle1.focus();
    }
  }

  _calculateValue(snapToNearestTick = false) {
    let value;
    if (this.options.range) {
      value = [this.options.min, this.options.max];
      if (this._percentage[0] !== 0) value[0] = this._applyPrecision(this._toValue(this._percentage[0]));
      if (this._percentage[1] !== 100) value[1] = this._applyPrecision(this._toValue(this._percentage[1]));
    } else {
      value = this._applyPrecision(parseFloat(this._toValue(this._percentage[0])));
    }
    if (snapToNearestTick && this.options.ticks.length > 0) {
      let nearest = [value, Infinity];
      for (const tick of this.options.ticks) {
        const dist = Math.abs(tick - value);
        if (dist <= nearest[1]) nearest = [tick, dist];
      }
      if (nearest[1] <= this.options.ticksSnapBounds) return nearest[0];
    }
    return value;
  }

  // ------------------------------------------------------------- render

  _render() {
    const p = this.options.reversed
      ? [100 - this._percentage[0], this.options.range ? 100 - this._percentage[1] : this._percentage[1]]
      : [this._percentage[0], this._percentage[1]];

    this.dom.handle1.style[this._stylePos] = `${p[0]}%`;
    this.dom.handle1.setAttribute('aria-valuenow', this._value[0]);
    this.dom.handle2.style[this._stylePos] = `${p[1]}%`;
    this.dom.handle2.setAttribute('aria-valuenow', this._value[1]);

    this._renderRangeHighlights(p);
    this._renderTicks(p);
    this._renderTooltips(p);
    this._renderTrack(p);
  }

  _renderRangeHighlights(p) {
    if (this.dom.rangeHighlights.length === 0) return;
    for (let i = 0; i < this.options.rangeHighlights.length; i += 1) {
      let start = this._toPercentage(this.options.rangeHighlights[i].start);
      let end = this._toPercentage(this.options.rangeHighlights[i].end);
      if (this.options.reversed) [start, end] = [100 - end, 100 - start];
      const el = this.dom.rangeHighlights[i];
      if (start < 0 || start > 100 || end < 0 || end > 100) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = '';
      const from = Math.min(start, end);
      const size = Math.abs(start - end);
      if (this.options.orientation === 'vertical') {
        el.style.top = `${from}%`;
        el.style.height = `${size}%`;
      } else {
        el.style[this.options.rtl ? 'right' : 'left'] = `${from}%`;
        el.style.width = `${size}%`;
      }
    }
  }

  _renderTicks(p) {
    if (this.dom.ticks.length === 0) return;
    const vertical = this.options.orientation === 'vertical';
    const sizeProp = vertical ? 'height' : 'width';
    const marginProp = vertical ? 'marginTop' : this.options.rtl ? 'marginRight' : 'marginLeft';
    const gap = this._state.size / (this.options.ticks.length - 1);

    if (this.dom.tickLabelContainer) {
      if (this.options.ticksPositions.length === 0 && !vertical) {
        this.dom.tickLabelContainer.style[marginProp] = `${-gap / 2}px`;
      }
    }

    for (let i = 0; i < this.options.ticks.length; i += 1) {
      let position = this.options.ticksPositions[i] ?? this._toPercentage(this.options.ticks[i]);
      if (this.options.reversed) position = 100 - position;
      const tick = this.dom.ticks[i];
      tick.style[this._stylePos] = `${position}%`;
      removeClass(tick, 'cui-in-selection');
      const inSelection = this.options.range
        ? position >= p[0] && position <= p[1]
        : (this.options.selection === 'after' && position >= p[0]) || (this.options.selection === 'before' && position <= p[0]);
      if (inSelection) addClass(tick, 'cui-in-selection');

      const label = this.dom.tickLabels[i];
      if (!label) continue;
      label.style[sizeProp] = `${gap}px`;
      if (!vertical && this.options.ticksPositions[i] !== undefined) {
        label.style.position = 'absolute';
        label.style[this._stylePos] = `${position}%`;
        label.style[marginProp] = `${-gap / 2}px`;
      } else if (vertical) {
        label.style[this.options.rtl ? 'marginRight' : 'marginLeft'] = `${this.dom.root.offsetWidth}px`;
        if (this.dom.tickLabelContainer) this.dom.tickLabelContainer.style[marginProp] = `${(-this.dom.root.offsetWidth) / 2}px`;
      }
    }
  }

  _renderTooltips(p) {
    if (this.options.range) {
      this._setText(this.dom.tooltipInner, this.options.formatter(this._value));
      this.dom.tooltip.style[this._stylePos] = `${(p[0] + p[1]) / 2}%`;
      this.dom.tooltipMin.style[this._stylePos] = `${p[0]}%`;
      this.dom.tooltipMax.style[this._stylePos] = `${p[1]}%`;
      // Only invoke the formatter per-handle when the split tooltips are
      // actually visible — otherwise this calls a range-aware formatter
      // (like the currency-range example in the README) with a bare number
      // instead of the [low, high] pair it expects, for a tooltip nobody sees.
      if (this.options.tooltipSplit) {
        this._setText(this.dom.tooltipInnerMin, this.options.formatter(this._value[0]));
        this._setText(this.dom.tooltipInnerMax, this.options.formatter(this._value[1]));
      }
    } else {
      this._setText(this.dom.tooltipInner, this.options.formatter(this._value[0]));
      this.dom.tooltip.style[this._stylePos] = `${p[0]}%`;
    }
  }

  _renderTrack(p) {
    if (this.options.orientation === 'vertical') {
      const low = Math.min(p[0], p[1]);
      const high = Math.abs(p[0] - p[1]);
      this.dom.trackLow.style.top = '0';
      this.dom.trackLow.style.height = `${low}%`;
      this.dom.selection.style.top = `${low}%`;
      this.dom.selection.style.height = `${high}%`;
      this.dom.trackHigh.style.bottom = '0';
      this.dom.trackHigh.style.height = `${100 - low - high}%`;
      return;
    }
    const near = this._stylePos === 'right' ? 'right' : 'left';
    const far = near === 'right' ? 'left' : 'right';
    const low = Math.min(p[0], p[1]);
    const high = Math.abs(p[0] - p[1]);
    this.dom.trackLow.style[near] = '0';
    this.dom.trackLow.style.width = `${low}%`;
    this.dom.selection.style[near] = `${low}%`;
    this.dom.selection.style.width = `${high}%`;
    this.dom.trackHigh.style[far] = '0';
    this.dom.trackHigh.style.width = `${100 - low - high}%`;
  }

  _setText(el, text) {
    el.textContent = text;
  }

  _toValue(percentage) {
    return this.scale.toValue(percentage, this.options);
  }

  _toPercentage(value) {
    return this.scale.toPercentage(value, this.options);
  }

  _applyPrecision(value) {
    const precision = this.options.precision != null ? this.options.precision : decimalPlaces(this.options.step);
    return toFixedNumber(value, precision);
  }

  _showTooltip() {
    if (!this.options.tooltipSplit) {
      addClass(this.dom.tooltip, 'cui-in');
      this.dom.tooltipMin.style.display = 'none';
      this.dom.tooltipMax.style.display = 'none';
    } else {
      addClass(this.dom.tooltipMin, 'cui-in');
      addClass(this.dom.tooltipMax, 'cui-in');
      this.dom.tooltip.style.display = 'none';
    }
    this._state.over = true;
  }

  _hideTooltip() {
    if (!this._state.inDrag && !this._alwaysShowTooltip) {
      removeClass(this.dom.tooltip, 'cui-in');
      removeClass(this.dom.tooltipMin, 'cui-in');
      removeClass(this.dom.tooltipMax, 'cui-in');
    }
    this._state.over = false;
  }

  // -------------------------------------------------------------- events

  on(event, handler) {
    if (!this._listeners.has(event)) this._listeners.set(event, new Set());
    this._listeners.get(event).add(handler);
    return this;
  }

  off(event, handler) {
    this._listeners.get(event)?.delete(handler);
    return this;
  }

  _emit(event, value) {
    for (const handler of this._listeners.get(event) ?? []) handler(value);
  }

  // ---------------------------------------------------------- public api

  getValue() {
    return this.options.range ? [...this._value] : this._value[0];
  }

  setValue(value, triggerSlide = false, triggerChange = false) {
    const previous = this.getValue();

    if (this.options.range) {
      const [a, b] = this._normalizeArray(value ?? [this.options.min, this.options.max]);
      this._value = [
        clamp(this._applyPrecision(a), this.options.min, this.options.max),
        clamp(this._applyPrecision(b), this.options.min, this.options.max),
      ];
    } else {
      const scalar = this._normalizeScalar(value ?? 0);
      const single = clamp(this._applyPrecision(scalar), this.options.min, this.options.max);
      this._value = [single, this.options.selection === 'after' ? this.options.max : this.options.min];
      addClass(this.dom.handle2, 'cui-hidden');
    }

    this._percentage =
      this.options.max > this.options.min
        ? [this._toPercentage(this._value[0]), this._toPercentage(this._value[1]), (100 * this.options.step) / (this.options.max - this.options.min)]
        : [0, 0, 100];

    this._render();
    this._syncElement();

    const current = this.getValue();
    if (triggerSlide) this._emit('slide', current);
    if (JSON.stringify(previous) !== JSON.stringify(current) && triggerChange) {
      this._emit('change', { oldValue: previous, newValue: current });
    }
    return this;
  }

  _normalizeArray(value) {
    const arr = Array.isArray(value) ? value : [value, value];
    for (const entry of arr) {
      if (typeof entry !== 'number' || Number.isNaN(entry)) throw new Error(`CuiSlider: invalid value '${entry}'`);
    }
    return arr;
  }

  _normalizeScalar(value) {
    const num = Array.isArray(value) ? value[0] : value;
    if (Number.isNaN(Number(num))) throw new Error(`CuiSlider: invalid value '${num}'`);
    return Number(num);
  }

  _syncElement() {
    const value = this.getValue();
    this.element.setAttribute('data-value', value);
    this.element.setAttribute('value', value);
    this.element.value = value;
  }

  getOption(name) {
    return name ? this.options[name] : { ...this.options };
  }

  setOption(name, value) {
    this.options[name] = value;
    return this;
  }

  isEnabled() {
    return this._state.enabled;
  }

  enable() {
    this._state.enabled = true;
    this.dom.handle1.setAttribute('tabindex', '0');
    this.dom.handle2.setAttribute('tabindex', '0');
    removeClass(this.dom.root, 'cui-slider-disabled');
    this._emit('slideEnabled');
    return this;
  }

  disable() {
    this._state.enabled = false;
    this.dom.handle1.removeAttribute('tabindex');
    this.dom.handle2.removeAttribute('tabindex');
    addClass(this.dom.root, 'cui-slider-disabled');
    this._emit('slideDisabled');
    return this;
  }

  toggle() {
    return this._state.enabled ? this.disable() : this.enable();
  }

  setTheme(theme) {
    this.options.theme = theme;
    this.dom.root.dataset.theme = theme;
    return this;
  }

  relayout() {
    this._state.offset = elementOffset(this.dom.root);
    this._state.size = this.dom.root[this._sizeProp];
    this._render();
    return this;
  }

  getElement() {
    return this.dom.root;
  }

  destroy() {
    this._unbindEvents();
    this.dom.root.remove();
    this.element.style.display = this._originalDisplay;
    this.element.removeAttribute('data-value');
    this._listeners.clear();
  }
}
