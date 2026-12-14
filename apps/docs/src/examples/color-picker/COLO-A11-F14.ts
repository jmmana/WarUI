import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F14',
  title: 'Shift along the cross axis',
  expected:
    'The popover shifts to stay inside the viewport; partial stickiness keeps it overlapping an anchor that leaves the view.',
  controls: [
    check('shift', 'shift', true),
    choice('sticky', 'sticky', 'partial', ['partial', 'always']),
    numberControl('padding', 'collisionPadding', 8, 0, 48),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.placement = 'bottom-start';
    e.shift = Boolean(v.shift);
    e.sticky = v.sticky as typeof e.sticky;
    e.collisionPadding = Number(v.padding);
    e.style.setProperty('margin-inline-start', 'auto');
    e.show();
    log('trigger near the right edge');
  },
});
