import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F06',
  title: 'Persisted group expansion state',
  expected:
    'Collapse a group and reload: the expansion state is restored before the first paint. A new version discards the stored state.',
  controls: [choice('version', 'Version', '1', ['1', '2'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = 'status';
    element.groupOptions = {
      expansionPersistence: {
        storage: 'session',
        key: 'war-docs-data-view-f06',
        version: Number(values.version ?? 1),
      },
    };
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
    }));
  },
});
