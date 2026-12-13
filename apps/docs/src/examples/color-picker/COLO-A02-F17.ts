import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F17',
  title: 'Display-P3 and wide-gamut awareness',
  expected:
    'The picker can detect the display gamut and write color(display-p3 ...) strings that parse back to the same coordinates, with an sRGB fallback format.',
  controls: [
    check('detect', 'detectDisplayGamut', true),
    choice('format', 'format', 'display-p3', ['display-p3', 'hex', 'oklch']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.detectDisplayGamut = Boolean(v.detect);
    e.fallbackFormat = 'hex';
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.onDisplayGamutDetected = (gamut) => log(`display gamut: ${gamut}`);
    e.value = { h: 215, s: 76, v: 96 };
  },
});
