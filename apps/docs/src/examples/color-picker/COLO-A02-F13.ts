import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F13',
  title: 'Missing and powerless components',
  expected:
    'An achromatic color has a powerless hue. With emitNone the text writes none for it; without it the hue is kept and restored exactly after a round trip.',
  controls: [
    check('emitNone', 'emitNone'),
    check('preserve', 'preserveHueOnAchromatic', true),
    choice('format', 'format', 'hsl', ['hsl', 'hwb', 'lch', 'oklch']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.hslSyntax = 'modern';
    e.emitNone = Boolean(v.emitNone);
    e.preserveHueOnAchromatic = Boolean(v.preserve);
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.value = { h: 210, s: 0, v: 50 };
    bindReadout(e, log, () => JSON.stringify((e.getValue as () => unknown)()));
  },
});
