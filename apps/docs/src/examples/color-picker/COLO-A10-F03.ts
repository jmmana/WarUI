import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F03',
  title: 'Density variants',
  expected:
    'Switching density resizes spacing, thumbs, tracks and inputs together.',
  controls: [
    choice('density', 'density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    numberControl('width', 'container width', 280, 200, 480),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.densityVariant = v.density as typeof e.densityVariant;
    e.tokens = { width: `${Number(v.width)}px` };
    void e.updateComplete.then(() =>
      log(
        `gap ${e.style.getPropertyValue('--war-cp-gap')}, thumb ${e.style.getPropertyValue('--war-cp-thumb-size')}`,
      ),
    );
  },
});
