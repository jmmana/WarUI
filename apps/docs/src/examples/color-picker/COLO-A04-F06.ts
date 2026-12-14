import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F06',
  title: 'No-color or transparent option',
  expected:
    'The no-color swatch is selected only for the sentinel value, never for a preset that happens to be transparent. Choosing it logs swatchSelect with source none.',
  controls: [
    check('none', 'showNoColor', true),
    choice('position', 'noColorPosition', 'start', ['start', 'end']),
    textControl('label', 'noColorLabel', 'No color'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Swatch ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.showAlpha = true;
    e.showNoColor = Boolean(v.none);
    e.noColorPosition = v.position as typeof e.noColorPosition;
    e.noColorLabel = String(v.label);
    e.addEventListener('swatchSelect', (event) =>
      log(`swatchSelect ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
