import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F13',
  title: 'Native form reset',
  expected:
    'A form reset restores the default value with reason form-reset and clears validation and touched state.',
  controls: [],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(100, 60%, 40%)';
    e.required = true;
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Simulate form reset', () => e.formResetCallback());
  },
});
