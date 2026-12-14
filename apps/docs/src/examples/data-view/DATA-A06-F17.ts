import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F17',
  title: 'Placeholders, error, retry and end states',
  expected:
    'A failed batch keeps the loaded items and shows an error with a retry action. Auto-retry follows the configured backoff.',
  controls: [choice('retry', 'Auto retry', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    let calls = 0;
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      mode: 'loadMore',
      batchSize: 5,
      autoRetry:
        values.retry === 'on'
          ? { attempts: 2, backoff: [500, 1000] }
          : undefined,
      templates: {
        end: () => 'You reached the end',
        error: () => 'Something went wrong',
      },
      load: async ({ offset = 0, pageSize }) => {
        calls++;
        if (calls % 3 === 0) throw new Error('simulated failure');
        return {
          total: 15,
          items: Array.from(
            { length: Math.max(0, Math.min(pageSize, 15 - offset)) },
            (_, i) => ({ id: offset + i, name: `Entry ${offset + i + 1}` }),
          ),
        };
      },
    };
  },
});
