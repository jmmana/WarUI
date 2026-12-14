import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F11',
  title: 'Localized color-name text input',
  expected:
    'Typing shows localized suggestions; choosing one or pressing Enter on an exact match sets the color and fires nameResolve.',
  controls: [
    choice('locale', 'locale', 'es', ['es', 'fr', 'de', 'ja']),
    check('auto', 'nameAutocomplete', true),
    choice('matching', 'nameMatching', 'ignore-accents', [
      'exact',
      'ignore-case',
      'ignore-accents',
    ]),
  ],
  setup(e, v, log) {
    e.panels = ['hue'];
    e.locale = String(v.locale);
    e.acceptColorNames = true;
    e.nameAutocomplete = Boolean(v.auto);
    e.nameMatching = v.matching as typeof e.nameMatching;
    e.localizedReadout = ['name'];
    e.addEventListener('nameResolve', (ev) =>
      log(`nameResolve ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
  },
});
