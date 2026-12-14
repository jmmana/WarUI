import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F07',
  title: 'Apply and cancel footer',
  expected:
    'With commitMode confirm, valueChange is emitted only after Apply. Cancel and Escape restore the committed value.',
  controls: [],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.commitMode = 'confirm';
    e.defaultValue = 'hsl(150, 60%, 40%)';
    for (const name of ['valueChange', 'draftChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
