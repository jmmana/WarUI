import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F13',
  title: 'Custom swatches: reorder',
  expected:
    'Drag a custom swatch onto another to move it, or press Alt with the arrow keys. Escape cancels a drag, dropping outside the grid cancels it, and every completed move logs exactly one customSwatchesChange.',
  controls: [check('reorder', 'allowCustomReorder', true)],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    e.customSwatches = [0, 60, 120, 180].map((h) => ({ h, s: 70, v: 85 }));
    e.allowCustomAdd = true;
    e.swatchColumns = 4;
    e.allowCustomReorder = Boolean(v.reorder);
    for (const name of ['customSwatchesChange', 'reorderStart', 'reorderEnd'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    button('moveCustomSwatch(0, 3)', () => e.moveCustomSwatch(0, 3));
  },
});
