import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F18',
  title: 'Ring variant (hue ring around SV square)',
  expected:
    'The ring controls hue and the inner square controls saturation and value. A thicker ring shrinks the inner square. Alpha, when enabled, appears as a linear slider below.',
  controls: [
    {
      name: 'thickness',
      label: 'Ring thickness',
      type: 'number',
      default: 28,
      min: 16,
      max: 80,
    },
    check('alpha', 'Show alpha'),
  ],
  setup(e, v, log) {
    e.variant = 'ring';
    e.ringThickness = Number(v.thickness);
    e.showAlpha = Boolean(v.alpha);
    e.defaultValue = '#14b8a6';
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
