import { h } from '../utils/dom.js';

function buildTooltip(modifier) {
  const arrow = h('div', { class: 'cui-tooltip-arrow' });
  const inner = h('div', { class: 'cui-tooltip-inner' });
  const tooltip = h('div', { class: `cui-tooltip cui-tooltip-${modifier}`, role: 'presentation' }, [arrow, inner]);
  return { tooltip, inner };
}

/**
 * Builds the slider's DOM structure. Returns element references the
 * CuiSlider class wires up behavior onto; contains no behavior itself.
 */
export function buildSliderDom(options) {
  const trackLow = h('div', { class: 'cui-slider-track-low' });
  const selection = h('div', { class: 'cui-slider-selection' });
  const trackHigh = h('div', { class: 'cui-slider-track-high' });
  const track = h('div', { class: 'cui-slider-track' }, [trackLow, selection, trackHigh]);

  const rangeHighlights = [];
  if (Array.isArray(options.rangeHighlights)) {
    for (const highlight of options.rangeHighlights) {
      const el = h('div', { class: `cui-slider-range-highlight cui-slider-selection ${highlight.class ?? ''}`.trim() });
      rangeHighlights.push(el);
      track.appendChild(el);
    }
  }

  const handle1 = h('div', {
    class: 'cui-slider-handle cui-slider-handle-min',
    role: 'slider',
    'aria-valuemin': options.min,
    'aria-valuemax': options.max,
  });
  const handle2 = h('div', {
    class: 'cui-slider-handle cui-slider-handle-max',
    role: 'slider',
    'aria-valuemin': options.min,
    'aria-valuemax': options.max,
  });

  const labelledby = options.labelledby;
  if (Array.isArray(labelledby)) {
    if (labelledby[0]) handle1.setAttribute('aria-labelledby', labelledby[0]);
    if (labelledby[1]) handle2.setAttribute('aria-labelledby', labelledby[1]);
  } else if (labelledby) {
    handle1.setAttribute('aria-labelledby', labelledby);
    handle2.setAttribute('aria-labelledby', labelledby);
  }

  const ticks = [];
  let ticksContainer = null;
  if (Array.isArray(options.ticks) && options.ticks.length > 0) {
    ticksContainer = h('div', { class: 'cui-slider-tick-container' });
    for (let i = 0; i < options.ticks.length; i += 1) {
      const tick = h('div', { class: 'cui-slider-tick' });
      ticks.push(tick);
      ticksContainer.appendChild(tick);
    }
    selection.classList.add('cui-slider-tick-selection');
  }

  const tickLabels = [];
  let tickLabelContainer = null;
  if (Array.isArray(options.ticksLabels) && options.ticksLabels.length > 0) {
    tickLabelContainer = h('div', { class: 'cui-slider-tick-label-container' });
    const noExplicitPositions = options.ticksPositions.length === 0;
    for (let i = 0; i < options.ticksLabels.length; i += 1) {
      const index = options.reversed && noExplicitPositions ? options.ticksLabels.length - (i + 1) : i;
      const label = h('div', { class: 'cui-slider-tick-label' });
      label.innerHTML = options.ticksLabels[index];
      tickLabels.push(label);
      tickLabelContainer.appendChild(label);
    }
  }

  const mainTooltip = buildTooltip('main');
  const minTooltip = buildTooltip('min');
  const maxTooltip = buildTooltip('max');

  const children = [track, mainTooltip.tooltip, minTooltip.tooltip, maxTooltip.tooltip];
  if (tickLabelContainer) children.push(tickLabelContainer);
  if (ticksContainer) children.push(ticksContainer);
  children.push(handle1, handle2);

  const root = h('div', { class: 'cui-slider' }, children);

  return {
    root,
    track,
    trackLow,
    selection,
    trackHigh,
    rangeHighlights,
    handle1,
    handle2,
    ticks,
    ticksContainer,
    tickLabels,
    tickLabelContainer,
    tooltip: mainTooltip.tooltip,
    tooltipInner: mainTooltip.inner,
    tooltipMin: minTooltip.tooltip,
    tooltipInnerMin: minTooltip.inner,
    tooltipMax: maxTooltip.tooltip,
    tooltipInnerMax: maxTooltip.inner,
  };
}
