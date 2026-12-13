import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F17',
  title: 'Display-P3 and wide-gamut awareness',
  expected:
    'The picker can detect the display gamut and write color(display-p3 ...) strings that parse back to the same coordinates, with an sRGB fallback format. A badge names the display gamut, a dashed line marks the sRGB boundary in wide-gamut modes, and a text note says when a color is outside sRGB.',
  controls: [
    check('detect', 'detectDisplayGamut', true),
    choice('working', 'workingGamut', 'display-p3', [
      'srgb',
      'display-p3',
      'rec2020',
    ]),
    check('simulate', 'simulateSrgbDisplay', false),
    choice('format', 'format', 'display-p3', ['display-p3', 'hex', 'oklch']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs', 'insights'];
    e.workingGamut = v.working as typeof e.workingGamut;
    e.simulateSrgbDisplay = Boolean(v.simulate);
    e.detectDisplayGamut = Boolean(v.detect);
    e.fallbackFormat = 'hex';
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.onDisplayGamutDetected = (gamut) => log(`display gamut: ${gamut}`);
    e.value = { h: 215, s: 76, v: 96 };
    e.gamutReport(`color(display-p3 0.2 0.9 0.3)`);
    log(`fallback pair: ${JSON.stringify(e.getFallbackPair())}`);
  },
});
