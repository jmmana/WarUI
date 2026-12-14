import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F11',
  title: 'Compositor-only thumb movement',
  expected:
    'Transform positioning moves the thumb without layout; will-change applies only while dragging and containment keeps focus rings visible.',
  controls: [
    choice('pos', 'thumbPositioning', 'transform', ['transform', 'inset']),
    choice('contain', 'containment', 'content', ['strict', 'content', 'none']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.thumbPositioning = v.pos as typeof e.thumbPositioning;
    e.containment = v.contain as typeof e.containment;
    log(`${String(v.pos)} / contain ${String(v.contain)}`);
  },
});
