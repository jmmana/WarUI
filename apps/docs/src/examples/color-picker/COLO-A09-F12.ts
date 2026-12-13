import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F12',
  title: 'RTL layout mirroring',
  expected:
    'Switching direction mirrors the layout without a remount, and the picker-level dir wins over the container.',
  controls: [
    choice('container', 'container dir', 'rtl', ['ltr', 'rtl', 'auto']),
    choice('own', 'picker dir', 'inherit', ['inherit', 'ltr', 'rtl']),
    choice('locale', 'locale', 'ar', ['ar', 'he', 'fa', 'en']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.locale = String(v.locale);
    if (e.parentElement)
      e.parentElement.setAttribute('dir', String(v.container));
    if (v.own === 'inherit') e.removeAttribute('dir');
    else e.setAttribute('dir', String(v.own));
    e.addEventListener('directionChange', (ev) =>
      log(`directionChange ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
    void e.updateComplete.then(() =>
      log(`direction: ${e.resolvedDirection()}`),
    );
  },
});
