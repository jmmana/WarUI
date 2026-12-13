import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F17',
  title: 'Contrast annotations on harmony and scale swatches',
  expected:
    'Each swatch shows its ratio or a pass or fail note against the reference background.',
  controls: [
    choice('format', 'swatchContrastFormat', 'ratio', ['ratio', 'pass']),
    choice('level', 'swatchContrastLevel', 'AA', ['AA', 'AAA']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.colorScales = ['shades'];
    e.harmonies = ['complementary'];
    e.swatchContrast = true;
    e.swatchContrastFormat = v.format as typeof e.swatchContrastFormat;
    e.swatchContrastLevel = v.level as typeof e.swatchContrastLevel;
  },
});
