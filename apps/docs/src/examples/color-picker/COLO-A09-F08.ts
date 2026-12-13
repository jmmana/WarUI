import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F08',
  title: 'Localized built-in color names',
  expected:
    'Tooltips and the readout show localized names; the canonical keyword can follow in parentheses.',
  controls: [
    choice('locale', 'locale', 'fr', ['en', 'fr', 'es', 'de', 'ja']),
    check('show', 'showColorName', true),
    check('canonical', 'showCanonicalKeyword', false),
  ],
  setup(e, v, log) {
    e.panels = ['swatches'];
    e.defaultValue = { h: 0, s: 100, v: 100 };
    e.swatches = [0, 60, 120, 240, 300].map((h) => ({
      color: { h, s: 100, v: 100 },
    }));
    e.locale = String(v.locale);
    e.showColorName = Boolean(v.show);
    e.showCanonicalKeyword = Boolean(v.canonical);
    e.localizedReadout = ['name'];
  },
});
