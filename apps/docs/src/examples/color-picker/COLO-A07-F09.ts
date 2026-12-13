import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F09',
  title: 'readOnly state',
  expected:
    'Read-only blocks every mutation from pointer, keyboard, text, clear and reset while the value stays readable and submitted.',
  controls: [check('readonly', 'readOnly', true)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(10, 70%, 50%)';
    e.clearable = true;
    e.readOnly = Boolean(v.readonly);
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Try clear()', () => log(`clear() returned ${String(e.clear())}`));
  },
});
