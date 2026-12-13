import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F18',
  title: 'Server-side lazy loading of group contents',
  expected:
    'Only the group headers load first, with server counts. Expanding a group requests its first page and later pages are fetched one at a time.',
  controls: [choice('page', 'Page size', '25', ['25', '50', '100'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    const services = ['api', 'db', 'cache'];
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.groupPageSize = Number(values.page);
    element.groupDataSource = {
      getGroups: async () =>
        services.map((key) => ({
          key,
          count: 1000,
          aggregates: { errors: 12 },
        })),
      getGroupItems: async (keyPath, { offset, limit }) =>
        Array.from({ length: limit }, (_, i) => ({
          id: offset + i,
          name: `${keyPath.join('/')} entry ${offset + i}`,
        })),
    };
    queueMicrotask(() => element.expandLazyGroup(['api']));
  },
});
