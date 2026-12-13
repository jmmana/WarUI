import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { wait } from '../../lib/data-view-demo.js';

const levels = ['critical', 'high', 'medium', 'low'];

export default dataviewExample({
  id: 'DATA-A01-F20',
  title: 'Server-side grouping',
  expected:
    'The first query returns only group headers. Expanding a group loads that group alone; collapsing and re-expanding reuses the cached rows.',
  controls: [
    check('aggregates', 'Aggregates', true),
    choice('latency', 'Latency (ms)', '400', ['0', '400', '1500']),
  ],
  setup(element, values, log) {
    element.remoteOperations = { grouping: true };
    element.groupDescriptors = [{ field: 'severity' }];
    element.itemTemplate = (item) => item.title as never;
    element.onGroupExpand = (key) => log(`Expand ${key}`);
    element.dataProvider = {
      async load({ signal, query }) {
        await wait(Number(values.latency), signal);
        if (query.groupKey)
          return Array.from({ length: 3 }, (_, index) => ({
            id: `${query.groupKey}-${index}`,
            title: `${query.groupKey} issue ${index + 1}`,
          }));
        return levels.map((level, index) => ({
          groupKey: level,
          count: (index + 1) * 3,
          ...(values.aggregates === true
            ? { aggregates: { sum: (index + 1) * 30 } }
            : {}),
        }));
      },
    };
  },
});
