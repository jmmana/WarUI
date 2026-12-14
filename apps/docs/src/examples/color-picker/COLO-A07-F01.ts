import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F01',
  title: 'Uncontrolled usage with defaultValue',
  expected:
    'The picker starts at defaultValue and manages its own value. Changing defaultValue later has no effect until the demo is remounted.',
  controls: [textControl('default', 'defaultValue', 'hsl(224, 100%, 60%)')],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = String(v.default);
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Read getValue()', () => log(`getValue ${String(e.getValue())}`));
  },
});
