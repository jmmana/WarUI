import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F14',
  title: 'Scroll position restoration',
  expected:
    'After leaving and coming back, the same anchor item is at the same offset, even when items were inserted above it.',
  controls: [
    choice('storage', 'Storage', 'session', ['memory', 'session']),
    choice('strategy', 'Strategy', 'anchor', ['anchor', 'offset']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemSize: 48 };
    element.scrollRestoration = {
      enabled: true,
      storageKey: 'docs-catalog',
      storage: values.storage as 'memory' | 'session',
      strategy: values.strategy as 'anchor' | 'offset',
    };
    element.data = Array.from({ length: 5000 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
    }));
  },
});
