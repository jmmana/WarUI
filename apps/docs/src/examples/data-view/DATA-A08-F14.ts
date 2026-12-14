import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F14',
  title: 'Keyboard-accessible reordering',
  expected:
    'Space picks the focused item up, arrow keys move it and announce the position, Space drops it, Escape cancels. Ctrl+Arrow moves one step at once.',
  controls: [
    choice('scheme', 'Key scheme', 'space-arrows', [
      'space-arrows',
      'ctrl-arrows',
    ]),
    choice('custom', 'Custom announcement text', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'handle',
      keyScheme: values.scheme as 'space-arrows',
      reorderAnnouncements:
        values.custom === 'on'
          ? { move: (c) => `Now at ${c.position} of ${c.total}` }
          : undefined,
    };
    element.addEventListener('war-item-reorder', (event) => {
      const { key, fromIndex, toIndex } = (event as CustomEvent).detail;
      log(`moved ${String(key)} ${fromIndex} -> ${toIndex}`);
    });
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
  },
});
