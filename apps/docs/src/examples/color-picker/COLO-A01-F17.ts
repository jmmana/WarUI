import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F17',
  title: 'Triangle variant (hue ring with SV triangle)',
  expected:
    'Dragging the ring rotates hue; with follow rotation the triangle turns with it. Dragging inside the triangle mixes toward white or black. The ring and the triangle have independent thumbs and focus stops.',
  controls: [
    choice('rotation', 'Triangle rotation', 'follow', ['follow', 'fixed']),
    choice('size', 'Size', 'default', ['compact', 'default', 'expanded']),
  ],
  setup(e, v, log) {
    e.variant = 'triangle';
    e.triangleRotation = v.rotation === 'fixed' ? 'fixed' : 'follow';
    e.size = v.size as typeof e.size;
    e.defaultValue = '#8b5cf6';
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
