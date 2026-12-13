import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F04',
  title: 'Swatch shape and size options',
  expected:
    'All three shapes and the sm, md and lg sizes render. A numeric size sets width and height, sizes below 12 are clamped with a warning, and --war-swatch-size or --war-swatch-radius override the props. Each pointer target is at least 24 by 24 CSS pixels.',
  controls: [
    choice('shape', 'swatchShape', 'rounded', ['square', 'rounded', 'circle']),
    choice('size', 'swatchSize', 'md', ['sm', 'md', 'lg']),
    numberControl('gap', 'swatchGap', 4, 0, 24),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Swatch ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.swatchShape = v.shape as typeof e.swatchShape;
    e.swatchSize = v.size as typeof e.swatchSize;
    e.swatchGap = Number(v.gap);
  },
});
