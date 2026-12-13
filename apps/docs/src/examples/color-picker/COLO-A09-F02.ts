import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F02',
  title: 'Partial overrides, fallback chain and missing-key handler',
  expected:
    'Overrides win, other keys resolve through the locale chain and the fallback, and a missing key fires missingMessage and renders by the chosen strategy.',
  controls: [
    textControl('locale', 'locale', 'fr-CA'),
    choice('fallback', 'fallbackLocale', 'en', ['en', 'de', 'es']),
    check('drop', 'drop a key from the catalog', false),
    choice('strategy', 'missing strategy', 'fallback', [
      'key',
      'fallback',
      'empty',
    ]),
  ],
  setup(e, v, log) {
    e.panels = ['hue'];
    e.locale = String(v.locale);
    e.fallbackLocale = String(v.fallback);
    e.messages = { hue: 'Nuance' };
    e.catalogs = {
      fr: v.drop ? { alpha: 'Opacité' } : { alpha: 'Opacité', area: 'Zone' },
    };
    e.missingMessageStrategy = v.strategy as typeof e.missingMessageStrategy;
    e.addEventListener('missingMessage', (ev) =>
      log(`missingMessage ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
    log(`hue=${e.getMessage('hue')} area=${e.getMessage('area')}`);
  },
});
