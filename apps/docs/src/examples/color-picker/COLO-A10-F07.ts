import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F07',
  title: 'Slider thumb customization',
  expected:
    'Shared tokens restyle both thumbs; per-slider tokens style hue and alpha separately; thumbFill value shows the current hue or color.',
  controls: [
    choice('shape', 'shape', 'round', ['round', 'square', 'pill']),
    check('shared', 'shared tokens', true),
    numberControl('size', 'size', 14, 8, 32),
    choice('fill', 'thumbFill', 'none', ['none', 'value']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    const radius =
      v.shape === 'round' ? '50%' : v.shape === 'square' ? '2px' : '999px';
    e.thumbFill = v.fill as typeof e.thumbFill;
    e.tokens = v.shared
      ? { 'thumb-size': `${Number(v.size)}px`, 'thumb-shape': radius }
      : {
          'hue-thumb-size': `${Number(v.size)}px`,
          'hue-thumb-shape': radius,
          'alpha-thumb-size': '10px',
          'alpha-thumb-shape': '2px',
        };
  },
});
