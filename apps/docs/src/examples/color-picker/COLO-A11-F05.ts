import {
  bindReadout,
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F05',
  title: 'Opt-in click-to-jump on tracks',
  expected:
    'Jump snaps to the click, step nudges toward it by the step size, none ignores track clicks; grabbing the thumb never jumps.',
  controls: [
    choice('track', 'trackClickBehavior', 'jump', ['jump', 'step', 'none']),
    choice('area', 'areaClickBehavior', 'jump', ['jump', 'none']),
    numberControl('step', 'step', 10, 1, 90),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.trackClickBehavior = v.track as typeof e.trackClickBehavior;
    e.areaClickBehavior = v.area as typeof e.areaClickBehavior;
    e.step = Number(v.step);
    bindReadout(e, log);
  },
});
