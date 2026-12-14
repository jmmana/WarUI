import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F11',
  title: 'Popover picker anchored to a trigger',
  expected:
    'Clicking the trigger opens the popover aligned to the placement and clicking again closes it; focus returns to the trigger when enabled.',
  controls: [
    choice('placement', 'placement', 'bottom-start', [
      'top',
      'top-start',
      'top-end',
      'bottom',
      'bottom-start',
      'bottom-end',
      'start',
      'start-start',
      'start-end',
      'end',
      'end-start',
      'end-end',
    ]),
    check('open', 'controlled open'),
    check('returnFocus', 'returnFocus', true),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.placement = v.placement as typeof e.placement;
    e.returnFocus = Boolean(v.returnFocus);
    if (v.open) e.open = true;
    e.addEventListener('openChange', (ev) => {
      const d = (ev as CustomEvent<{ open: boolean; reason: string }>).detail;
      log(`open=${String(d.open)} reason=${d.reason}`);
    });
  },
});
