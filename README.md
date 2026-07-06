# cliq-slider-control

A modern, dependency-free range/slider control with an optional jQuery plugin
bridge — a clean rewrite of the [bootstrap-slider](https://github.com/seiyria/bootstrap-slider)
feature set: single or dual-handle (range), horizontal/vertical, ticks,
tooltips, logarithmic scale, RTL, keyboard + touch support, all with zero
runtime dependencies at its core.

**[Live demo →](https://cliqthemes.github.io/cliqui-slider-control/)**

## Installation

```bash
npm install @cliqthemes/cliq-slider-control
```

```js
import { CuiSlider } from '@cliqthemes/cliq-slider-control';
import '@cliqthemes/cliq-slider-control/style.css';

const slider = new CuiSlider('#my-input', { min: 0, max: 100, value: 50 });
slider.on('change', ({ newValue }) => console.log(newValue));
```

### With jQuery

```js
import $ from 'jquery';
import { registerJQueryPlugin } from '@cliqthemes/cliq-slider-control/jquery';
import '@cliqthemes/cliq-slider-control/style.css';

registerJQueryPlugin($);

$('#my-input').cuiSlider({ min: 0, max: 100, value: 50 });
$('#my-input').on('change', function () {
  console.log($(this).cuiSlider('getValue'));
});
```

### Plain `<script>` tag / WordPress / no bundler

```html
<link rel="stylesheet" href="https://unpkg.com/@cliqthemes/cliq-slider-control/dist/cui-slider.css" />
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script> <!-- optional -->
<script src="https://unpkg.com/@cliqthemes/cliq-slider-control/dist/cui-slider.umd.cjs"></script>
<script>
  // window.CuiSlider is the constructor directly:
  const slider = new CuiSlider('#my-input', { min: 0, max: 100, value: 50 });

  // if jQuery was loaded first, $.fn.cuiSlider is already registered too:
  $('#my-input').cuiSlider({ min: 0, max: 100, value: 50 });
</script>
```

Every version published to npm is automatically mirrored on jsDelivr and
unpkg — no separate publish step. Pin an exact version
(`@cliqthemes/cliq-slider-control@0.1.0/...`) for production rather than the
unpinned URLs above.

## Quick start

Works on any `<input>` — its value stays in sync (`data-value` + `.value`),
so it still participates in native form submission:

```html
<input id="volume" type="text" />
```

```js
new CuiSlider('#volume', { min: 0, max: 100, step: 5, value: 40 });
```

Options can also come from `data-slider-*` attributes instead of JS:

```html
<input id="volume" type="text" data-slider-min="0" data-slider-max="100" data-slider-value="40" />
```

```js
new CuiSlider('#volume'); // reads the data-slider-* attributes above
```

### Range (dual-handle)

```js
new CuiSlider('#price-range', { min: 0, max: 1000, value: [200, 800] });
```

### Vertical, ticks, and a custom formatter

```js
new CuiSlider('#rating', {
  orientation: 'vertical',
  ticks: [0, 25, 50, 75, 100],
  ticksLabels: ['0', '25', '50', '75', '100'],
  value: 50,
  formatter: (v) => `${v}%`,
});
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | `'auto'` follows `prefers-color-scheme`; dark never applies unless requested |
| `min` / `max` / `step` | `number` | `0` / `10` / `1` | Range and increment |
| `precision` | `number \| null` | derived from `step` | Decimal places to round displayed/stored values to |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | |
| `value` | `number \| [number, number]` | `5` | Array enables range mode automatically |
| `range` | `boolean` | `false` | Force range mode without an array value |
| `selection` | `'before' \| 'after' \| 'none'` | `'before'` | Which side of a single handle gets the filled track |
| `tooltip` | `'show' \| 'hide' \| 'always'` | `'show'` | |
| `tooltipSplit` | `boolean` | `false` | Range mode: separate tooltips per handle instead of one combined |
| `tooltipPosition` | `'top' \| 'bottom' \| 'left' \| 'right' \| null` | `null` | Auto-picked based on orientation if unset |
| `handle` | `'round' \| 'triangle' \| 'custom'` | `'round'` | `'custom'` lets you style `.cui-slider-handle-custom` yourself |
| `reversed` | `boolean` | `false` | Flip the direction of the track |
| `rtl` | `'auto' \| boolean` | `'auto'` | Detected from computed `direction` when `'auto'` |
| `enabled` | `boolean` | `true` | |
| `formatter` | `(value) => string` | joins range as `"a : b"` | Formats tooltip text — see note below on the two shapes it can receive |
| `naturalArrowKeys` | `boolean` | `false` | Flip arrow key direction for vertical/reversed sliders |
| `ticks` / `ticksPositions` / `ticksLabels` | `number[]` / `number[]` / `string[]` | `[]` | `ticksPositions` lets ticks be spaced non-uniformly along the track |
| `ticksSnapBounds` | `number` | `0` | Snap distance (in value units) to the nearest tick while dragging |
| `scale` | `'linear' \| 'logarithmic'` | `'linear'` | |
| `rangeHighlights` | `{ start, end, class? }[]` | `[]` | Extra highlighted bands on the track |
| `labelledby` | `string \| [string, string] \| null` | `null` | `aria-labelledby` for the handle(s) |

### Custom number formatting (thousands/decimal separators, currency, locale)

`formatter` is a plain function — the library never parses or validates its
output, so it has full control over how numbers are displayed: separators,
currency symbols, decimal places, locale, anything:

```js
// US-style: comma thousands separator, $ prefix
formatter: (v) => `$${v.toLocaleString('en-US')}`,

// German-style: dot as thousands separator, comma as decimal separator
formatter: (v) => new Intl.NumberFormat('de-DE').format(v),

// Currency, locale-aware (symbol position, decimals, everything)
formatter: (v) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(v),

// fully manual, no Intl at all
formatter: (v) => v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
```

This is independent of `precision`/`step` (which control the *stored* value)
— `formatter` only affects the tooltip text.

### The `formatter` function's two call shapes

In range mode, the combined tooltip calls `formatter(value)` with the full
`[low, high]` pair — but if you also turn on `tooltipSplit`, each individual
handle's tooltip calls `formatter(value)` with just *that handle's* plain
number, so it can produce a shorter per-handle label. A `tooltipSplit`
formatter needs to handle both:

```js
formatter: (v) => (Array.isArray(v) ? `${currency.format(v[0])} - ${currency.format(v[1])}` : currency.format(v))
```

If you don't set `tooltipSplit`, you don't need to worry about this — the
per-handle call is skipped entirely since those tooltips are hidden anyway.

## API

```js
slider.getValue();
slider.setValue(value, triggerSlide, triggerChange);

slider.getOption();          // all options
slider.getOption('min');     // one option
slider.setOption('max', 200);

slider.isEnabled();
slider.enable();
slider.disable();
slider.toggle();

slider.setTheme('dark');
slider.relayout();           // recompute size/offset, e.g. after the container resizes
slider.getElement();         // the rendered wrapper element
slider.destroy();

slider.on('change', ({ oldValue, newValue }) => {});
slider.off('change', handler);
```

### Events

`slide` (fires continuously while dragging/stepping), `slideStart`,
`slideStop`, `change` (fires once the value actually settles on a new value),
`slideEnabled`, `slideDisabled`.

## Coming from bootstrap-slider?

This is a rewrite, not a drop-in replacement — a few intentional differences:

- **No jQuery required.** `new CuiSlider(el, options)` works standalone; the
  jQuery plugin (`$.fn.cuiSlider`) is an optional add-on you opt into.
- **`getAttribute`/`setAttribute` → `getOption`/`setOption`.** Clearer names —
  these were never about DOM attributes, just internal options.
- **CSS classes are prefixed `cui-` instead of unprefixed** (`.cui-slider`,
  `.cui-slider-handle`, `.cui-slider-tick`, etc.) and the visual design is a
  fresh, flat, CSS-variable-driven theme rather than a port of the original
  Bootstrap 3-era styling — see [Theming](#theming).
- **camelCase JS options** (`ticksPositions`, not `ticks_positions`) — the
  `data-slider-*` HTML attributes are unaffected and still work as before.

## Theming

Every visual value is a CSS variable on `.cui-slider`. Note that
`--cui-slider-selection-bg` only colors the *filled* side of the track —
don't forget `--cui-slider-track-bg` for the unfilled remainder, or most of
the bar will stay whatever color it already was:

```css
:root {
  --cui-slider-track-bg: #ede9fe;
  --cui-slider-selection-bg: #7c3aed;
  --cui-slider-handle-border: #7c3aed;
  --cui-slider-handle-border-focus: #a78bfa;
}
```

Dark mode is per-instance and opt-in — everything defaults to
`theme: 'light'` regardless of OS preference:

```js
new CuiSlider('#volume', { theme: 'dark' });  // always dark
new CuiSlider('#volume', { theme: 'auto' });  // follows prefers-color-scheme
slider.setTheme('dark');                       // change it later
```

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge). No IE support.

## License

MIT
