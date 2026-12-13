import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F06',
  title: 'Configurable percent unit display',
  expected:
    'The percent unit follows the locale pattern, fraction mode shows 0-1 values, and input accepts the value with or without the unit.',
  controls: [
    choice('display', 'percentDisplay', 'percent', ['percent', 'fraction']),
    check('units', 'showUnits', true),
    choice('locale', 'locale', 'fr-FR', ['en', 'fr', 'tr', 'ar']),
  ],
  setup(e, v, log) {
    e.panels = ['alpha'];
    e.defaultValue = { h: 210, s: 70, v: 80, a: 0.75 };
    e.locale = String(v.locale);
    e.percentDisplay = v.display as typeof e.percentDisplay;
    e.showUnits = Boolean(v.units);
    e.localizedReadout = ['alpha', 'alphaInput'];
    log(
      `0.75 -> ${e.formatPercent(0.75)}; parse "50" -> ${e.parsePercent('50')}`,
    );
  },
});
