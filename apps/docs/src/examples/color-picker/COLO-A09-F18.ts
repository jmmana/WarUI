import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F18',
  title: 'Native digits and numbering systems',
  expected:
    'Readouts use native digits while hex stays ASCII, and native digits typed into inputs commit correctly.',
  controls: [
    choice('system', 'numberingSystem', 'arabext', [
      'latn',
      'arab',
      'arabext',
      'deva',
    ]),
    check('accept', 'acceptNativeDigits', true),
    choice('format', 'format', 'rgb', ['hex', 'rgb', 'hsl']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.locale = 'fa-IR';
    e.numberingSystem = String(v.system);
    e.acceptNativeDigits = Boolean(v.accept);
    e.readoutFormat = String(v.format);
    e.localizedReadout = ['rgb', 'value', 'alphaInput'];
    log(`parse native 123: ${e.parseLocalizedNumber(e.formatNumber(123))}`);
  },
});
