import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F03',
  title: 'Swatch tooltips and accessible names',
  expected:
    'Hovering or focusing a swatch shows a tooltip. Escape hides it without closing the picker. Every swatch has a non-empty accessible name, a custom formatter can change the tooltip text, and a throwing formatter falls back to the default.',
  controls: [
    choice('format', 'swatchTooltipFormat', 'label', ['label', 'hex']),
    numberControl('delay', 'swatchTooltipDelay', 300, 0, 2000),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Swatch ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.swatchTooltipFormat = v.format as typeof e.swatchTooltipFormat;
    e.swatchTooltipDelay = Number(v.delay);
    e.addEventListener('focusedSwatchChange', (event) =>
      log(`focus ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
