import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F02',
  title: 'Light, dark and auto color modes',
  expected:
    'Light and dark apply fixed palettes; auto follows the simulated OS preference live and reports the resolved mode.',
  controls: [
    choice('scheme', 'colorScheme', 'auto', ['light', 'dark', 'auto']),
    check('os', 'simulate OS dark', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.colorScheme = v.scheme as typeof e.colorScheme;
    e.simulateOsDark = Boolean(v.os);
    e.addEventListener('colorSchemeResolved', (ev) =>
      log(`resolved ${JSON.stringify((ev as CustomEvent).detail)}`),
    );
  },
});
