import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F17',
  title: 'Runtime locale and direction switching',
  expected:
    'Switching updates labels, numbers, units and names in place; the color and focus stay, and localeChange fires.',
  controls: [check('auto', 'autoDirection', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'alpha'];
    e.defaultValue = { h: 120, s: 50, v: 50, a: 0.5 };
    e.autoDirection = Boolean(v.auto);
    e.localizedReadout = ['alpha', 'hue', 'valuetext'];
    e.addEventListener('localeChange', (ev) =>
      log(`localeChange ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
    for (const code of ['en', 'ar', 'de', 'ja'])
      button(code, () => void e.setLocale(code));
  },
});
