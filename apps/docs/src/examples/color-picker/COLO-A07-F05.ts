import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F05',
  title: 'Change event timing',
  expected:
    'changeTiming decides when valueChange fires: live, on commit or once on close. valueInput fires for every distinct working value.',
  controls: [
    choice('timing', 'changeTiming', 'commit', ['live', 'commit', 'close']),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(200, 70%, 50%)';
    e.changeTiming = v.timing as typeof e.changeTiming;
    for (const name of ['valueInput', 'valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
