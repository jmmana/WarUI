import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F01',
  title: 'Solid and gradient mode toggle',
  expected:
    'A Solid | Gradient segmented control switches modes. Gradient mode seeds the first stop with the solid color. Switching back restores the selected stop color and logs modeChange.',
  controls: [choice('mode', 'mode', 'solid', ['solid', 'gradient'])],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'gradient'];
    e.defaultValue = { h: 215, s: 80, v: 85 };
    e.allowedModes = ['solid', 'gradient'];
    for (const name of ['modeChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    e.setMode(v.mode as 'solid' | 'gradient');
    button('Reset demo', () => e.setMode('solid'));
  },
});
