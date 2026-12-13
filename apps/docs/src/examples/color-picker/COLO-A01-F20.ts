import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F20',
  title: 'Responsive and fluid sizing',
  expected:
    'With responsive on, the picker fills its container and the area keeps the chosen aspect ratio. Below 200 px the layout switches to compact density. The area never shrinks below the minimum size. Resize events fire at most once per animation frame. With responsive off the size stays fixed.',
  controls: [
    check('responsive', 'Responsive', true),
    choice('ratio', 'Aspect ratio', '4:3', ['1:1', '3:2', '4:3', '16:9']),
    {
      name: 'min',
      label: 'Minimum size',
      type: 'number',
      default: 120,
      min: 80,
      max: 240,
    },
    {
      name: 'max',
      label: 'Maximum size',
      type: 'number',
      default: 480,
      min: 240,
      max: 800,
    },
  ],
  setup(e, v, log) {
    e.responsive = Boolean(v.responsive);
    e.aspectRatio = String(v.ratio);
    e.minSize = Number(v.min);
    e.maxSize = Number(v.max);
    e.addEventListener('pickerResize', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
