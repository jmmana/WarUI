import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F12',
  title: 'Complementary harmony suggestions',
  expected:
    'The complementary color is shown as a swatch. Clicking it selects it and logs harmonySelect, and getHarmony returns the same list.',
  controls: [check('on', 'harmonies', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.harmonies = v.on ? ['complementary'] : [];
    for (const name of ['harmonySelect'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
