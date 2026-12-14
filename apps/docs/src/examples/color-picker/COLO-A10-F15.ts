import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F15',
  title: 'Motion and transition tokens',
  expected:
    'Thumbs animate according to the duration and easing tokens; with reduced motion every transition is instant.',
  controls: [
    numberControl('duration', 'duration ms', 120, 0, 600),
    choice('easing', 'easing', 'ease', ['ease', 'linear', 'ease-in-out']),
    choice('motion', 'reducedMotion', 'auto', ['auto', 'always', 'never']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.reducedMotion = v.motion as typeof e.reducedMotion;
    e.tokens = {
      duration: `${Number(v.duration)}ms`,
      easing: String(v.easing),
      'popover-duration': `${Number(v.duration)}ms`,
    };
    void e.updateComplete.then(() =>
      log(`reduced=${e.hasAttribute('data-reduced-motion')}`),
    );
  },
});
