import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F05',
  title: 'Checkerboard transparency styling',
  expected:
    'The pattern updates on the alpha track and the preview; turning it off shows a solid surface and dark mode swaps the defaults.',
  controls: [
    numberControl('size', 'tile size', 8, 2, 24),
    textControl('a', 'color A', '#ffffff'),
    textControl('b', 'color B', '#cfcfcf'),
    check('on', 'checkerboard', true),
    choice('scheme', 'colorScheme', 'light', ['light', 'dark']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.defaultValue = { h: 210, s: 70, v: 80, a: 0.5 };
    e.checkerboard = Boolean(v.on);
    e.colorScheme = v.scheme as typeof e.colorScheme;
    e.tokens = {
      'checker-size': `${Number(v.size)}px`,
      'checker-color-a': String(v.a),
      'checker-color-b': String(v.b),
    };
  },
});
