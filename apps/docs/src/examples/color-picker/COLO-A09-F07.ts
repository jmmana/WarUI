import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F07',
  title: 'Configurable degree unit display for hue',
  expected:
    'The hue readout converts and relabels in the chosen unit, with a symbol or localized word, and parses any supported suffix.',
  controls: [
    choice('unit', 'hueUnit', 'deg', ['deg', 'rad', 'grad', 'turn']),
    choice('style', 'degreeStyle', 'symbol', ['symbol', 'word']),
    choice('locale', 'locale', 'de', ['en', 'de', 'fr', 'es']),
  ],
  setup(e, v, log) {
    e.panels = ['hue'];
    e.defaultValue = { h: 120, s: 70, v: 80 };
    e.locale = String(v.locale);
    e.hueUnit = v.unit as typeof e.hueUnit;
    e.degreeStyle = v.style as typeof e.degreeStyle;
    e.localizedReadout = ['hue'];
    log(`parse "0.25 turn" -> ${e.parseHue('0.25 turn')} degrees`);
  },
});
