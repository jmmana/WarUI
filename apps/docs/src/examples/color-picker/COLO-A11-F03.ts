import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F03',
  title: 'Pointer capture during drag',
  expected:
    'With capture on, dragging outside keeps tracking and clamps to the edges; with capture off tracking stops outside the picker.',
  controls: [check('capture', 'capturePointer', true)],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.capturePointer = Boolean(v.capture);
    e.onDragStart = () => log('capture: ' + String(e.capturePointer));
    e.onDragEnd = (d) => log(`released at ${d.currentValue}`);
    e.onDragCancel = (d) => log(`cancelled: ${d.reason}`);
  },
});
