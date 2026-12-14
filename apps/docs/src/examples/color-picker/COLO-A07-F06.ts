import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F06',
  title: 'Detailed value-change event payload',
  expected:
    'valueChange carries value, previousValue, hex, rgb and hsl formats, reason, source and committed.',
  controls: [],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(210, 50%, 40%)';
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Clear', () => e.clear());
  },
});
