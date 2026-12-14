import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F01',
  title: 'Message catalog for UI labels',
  expected:
    'Picking a locale replaces the labels and aria-labels with that locale text. Show message keys renders the raw keys, and the JSON catalog edits labels live.',
  controls: [
    choice('locale', 'locale', 'en', ['en', 'de', 'fr', 'ja']),
    check('keys', 'showMessageKeys', false),
    textControl('catalog', 'catalog JSON', '{"hue":"Tone"}'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.locale = String(v.locale);
    e.showMessageKeys = Boolean(v.keys);
    try {
      e.catalogs = { [String(v.locale)]: JSON.parse(String(v.catalog)) };
    } catch {
      log('invalid catalog JSON');
    }
    e.localizedReadout = ['valuetext'];
    log(`hue label: ${e.getMessage('hue')}`);
  },
});
