import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F12',
  title: 'Slot overrides for subparts',
  expected:
    'Enabling a slot swaps in custom UI that reads and updates the value through the slot context.',
  controls: [
    check('footer', 'footer copy button', true),
    check('preview', 'large preview tile', false),
    check('header', 'header text', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    const doc = e.ownerDocument;
    e.partSlots = {
      ...(v.footer && {
        footer: (c) => {
          const b = doc.createElement('button');
          b.type = 'button';
          b.textContent = `Copy ${String(c.value)}`;
          b.addEventListener('click', () => log(`copied ${String(c.value)}`));
          return b;
        },
      }),
      ...(v.preview && { preview: (c) => `Tile ${String(c.value)}` }),
      ...(v.header && { header: () => 'Pick a color' }),
    };
  },
});
