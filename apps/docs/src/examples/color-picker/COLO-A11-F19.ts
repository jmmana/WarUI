import {
  bindReadout,
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F19',
  title: 'Correct mapping in transformed, zoomed and RTL contexts',
  expected:
    'The thumb stays under the pointer at any scale or rotation; RTL mirroring flips pointer and keyboard mapping together.',
  controls: [
    numberControl('scale', 'scale', 1, 0.5, 2),
    numberControl('rotate', 'rotate', 0, 0, 180),
    choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
    check('mirror', 'mirrorTracksInRtl', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.dir = String(v.dir);
    e.mirrorTracksInRtl = Boolean(v.mirror);
    e.transformAware = true;
    e.parentElement?.style.setProperty(
      'transform',
      `scale(${String(v.scale)}) rotate(${String(v.rotate)}deg)`,
    );
    bindReadout(e, log, (x) => `h ${Math.round(x.getColor().h)}`);
  },
});
