import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F10',
  title: 'Primary-pointer arbitration for multi-touch',
  expected:
    'In first mode a second finger is ignored, in latest mode control moves to the newest pointer, primary-only ignores non-primary pointers.',
  controls: [
    choice('mode', 'pointerArbitration', 'first', [
      'first',
      'primary-only',
      'latest',
    ]),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.pointerArbitration = v.mode as typeof e.pointerArbitration;
    e.onDragStart = (d) => log(`owner pointer: ${d.pointerType}`);
    e.addEventListener('pointerIgnored', () => log('ignored extra pointer'));
  },
});
