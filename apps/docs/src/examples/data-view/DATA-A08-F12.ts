import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F12',
  title: 'Drag-and-drop reordering',
  expected:
    'Dragging past the threshold lifts the item; dropping moves it and logs item-reorder with the source indexes. Dropping outside snaps back.',
  controls: [
    choice('dragBy', 'Drag by', 'handle', ['handle', 'item']),
    choice('layout', 'Layout', 'list', ['list', 'grid']),
    choice('threshold', 'dragStartThreshold px', '4', ['2', '4', '12']),
  ],
  attributes: (values) => [['layout', values.layout ?? 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: values.dragBy as 'handle',
      dragStartThreshold: Number(values.threshold),
    };
    element.addEventListener('war-item-reorder', (event) => {
      const { key, fromIndex, toIndex } = (event as CustomEvent).detail;
      log(`moved ${String(key)} ${fromIndex} -> ${toIndex}`);
    });
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Story ${id + 1}`,
    }));
  },
});
