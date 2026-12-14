import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { dropPosition, resizedWidth, swipeSide } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A10-F14',
  title: 'RTL drag direction for reorder, resize and swipe',
  expected:
    'Gestures use logical coordinates: resize deltas flip in RTL, drop positions are reported as before or after in logical order, and swipe actions sit on the start or end side.',
  controls: [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  attributes: (values) => [
    ['layout', 'grid'],
    ['dir', String(values.dir)],
  ],
  setup(element, values, log, button) {
    const dir = values.dir === 'rtl' ? 'rtl' : 'ltr';
    element.keyField = 'id';
    element.reorderable = true;
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
    button('Drag 30px right on a 100px column', () =>
      log(`width ${resizedWidth(100, 30, dir)}`),
    );
    button('Drop at 20% across a card', () =>
      log(`position ${dropPosition(0.2, dir)}`),
    );
    button('Where is the start action?', () =>
      log(`${swipeSide('start', dir)} side`),
    );
  },
});
