import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F05',
  title: 'Locale-aware numeric input parsing',
  expected:
    'Typing with the locale separator commits; in strict mode a wrong separator fires invalidInput and the last valid value returns on blur.',
  controls: [
    choice('locale', 'locale', 'fr-FR', ['en-US', 'de-DE', 'fr-FR']),
    choice('leniency', 'numberInputLeniency', 'strict', [
      'strict',
      'accept-dot',
      'any',
    ]),
    check('custom', 'custom parser', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['hue'];
    e.defaultValue = { h: 210, s: 70, v: 80, a: 0.75 };
    e.locale = String(v.locale);
    e.numberInputLeniency = v.leniency as typeof e.numberInputLeniency;
    e.parseNumber = v.custom
      ? (t) => (t === 'half' ? 0.5 : undefined)
      : undefined;
    e.localizedReadout = ['alphaInput'];
    e.addEventListener('invalidInput', (ev) =>
      log(`invalidInput ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
    button('Parse 0,75', () => log(String(e.parseLocalizedNumber('0,75'))));
    button('Parse 0.75', () => log(String(e.parseLocalizedNumber('0.75'))));
  },
});
