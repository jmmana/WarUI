import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F09',
  title: 'Horizontal cell virtualization for wide tables',
  expected:
    'Horizontal scrolling renders only the visible columns while the pinned ID column stays fixed.',
  controls: [choice('columns', 'Columns', '500', ['50', '500', '2000'])],
  attributes: () => [['layout', 'table']],
  setup(element, values) {
    const count = Number(values.columns);
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemHeight: 32, columns: true };
    element.rowColumns = Array.from({ length: count }, (_, i) => ({
      field: i === 0 ? 'id' : `f${i}`,
      header: i === 0 ? 'ID' : `Feature ${i}`,
      width: '120px',
      ...(i === 0 ? { pinned: true } : {}),
    }));
    element.data = Array.from({ length: 1000 }, (_, id) => ({
      id,
      ...Object.fromEntries(
        Array.from({ length: count - 1 }, (_, i) => [`f${i + 1}`, id * (i + 1)]),
      ),
    }));
  },
});
