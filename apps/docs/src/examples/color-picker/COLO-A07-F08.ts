import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F08',
  title: 'Reset to default',
  expected:
    'reset() restores resetValue, otherwise defaultValue, otherwise empty, and reports reason reset.',
  controls: [check('resetValue', 'useResetValue', false)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(30, 90%, 50%)';
    if (v.resetValue) e.resetValue = 'hsl(280, 60%, 50%)';
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Reset', () => e.reset());
  },
});
