import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F19',
  title: 'Virtualized rendering of grouped data',
  expected:
    'The virtual window keeps the row count roughly constant whatever the dataset size, and collapsing a group shortens the model at once.',
  controls: [
    choice('size', 'Dataset size', '10000', ['1000', '10000', '100000']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.groupBy = ['hub'];
    element.virtualize = { overscan: 5 };
    element.data = Array.from({ length: Number(values.size) }, (_, id) => ({
      id,
      name: `Parcel ${id}`,
      hub: `Hub ${id % 8}`,
    }));
    queueMicrotask(() => {
      const win = element.groupWindow(0, 400);
      element.dataset.renderedRows = String(win?.rows.length ?? 0);
    });
  },
});
