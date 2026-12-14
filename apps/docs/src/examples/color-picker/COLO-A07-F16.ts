import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F16',
  title: 'Imperative API for state control',
  expected:
    'setValue is silent unless emit is set and throws a TypeError for invalid input. Methods respect disabled and read-only.',
  controls: [check('emit', 'emit', false)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(0, 0%, 50%)';
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('setValue(violet)', () =>
      e.setValue('hsl(270, 60%, 50%)', { emit: Boolean(v.emit) }),
    );
    button('setValue(invalid)', () => {
      try {
        e.setValue('nope');
      } catch (error) {
        log(String(error));
      }
    });
    button('clear()', () => e.clear());
  },
});
