import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F04',
  title: 'Locale-aware number display',
  expected:
    'Displayed numbers use the locale separators and precision while the emitted value stays a plain number.',
  controls: [
    choice('locale', 'locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'hi-IN']),
    numberControl('precision', 'precision', 2, 0, 4),
    check('group', 'useGrouping', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.defaultValue = { h: 210, s: 70, v: 80, a: 0.75 };
    e.locale = String(v.locale);
    e.precision = Number(v.precision);
    e.useGrouping = Boolean(v.group);
    e.localizedReadout = ['numbers', 'alpha'];
    log(
      `1234567.891 -> ${e.formatNumber(1234567.891)} | emitted a=${e.getColor().a}`,
    );
  },
});
