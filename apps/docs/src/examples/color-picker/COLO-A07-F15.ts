import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F15',
  title: 'Dirty, touched and pristine state',
  expected:
    'Dirty follows the committed value against a baseline, touched becomes true on the first blur out of the picker, and each transition fires interactionStateChange once.',
  controls: [],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(60, 70%, 50%)';
    for (const name of ['interactionStateChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('markPristine()', () => e.markPristine());
    button('markUntouched()', () => e.markUntouched());
  },
});
