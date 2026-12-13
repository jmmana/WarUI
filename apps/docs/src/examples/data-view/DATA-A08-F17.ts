import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F17',
  title: 'Drag rules: canDrag, canDrop and cancel',
  expected:
    'A locked item does not lift. Invalid positions show a not-allowed indicator with a reason. Escape returns the item and emits drag-cancel.',
  controls: [
    choice('pinned', 'Enforce pinned rule', 'on', ['on', 'off']),
    choice('locked', 'Enforce locked rule', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      canDrag: (item) => !(values.locked !== 'off' && item.locked),
      canDrop: ({ target, position }) =>
        values.pinned !== 'off' && target.pinned && position === 'before'
          ? { allowed: false, reason: 'Pinned items stay on top' }
          : true,
    };
    element.addEventListener('war-drag-cancel', () => log('drag cancelled'));
    element.addEventListener('war-item-reorder', (event) =>
      log(`moved to ${String((event as CustomEvent).detail.toIndex)}`),
    );
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
      pinned: id < 2,
      locked: id === 5,
    }));
  },
});
