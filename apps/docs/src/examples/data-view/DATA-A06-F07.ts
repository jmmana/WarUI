import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F07',
  title: 'Fixed-height row virtualization for lists',
  expected:
    'Only the rows inside the viewport plus the overscan buffer exist in the DOM, and the scroll height equals the full list height.',
  controls: [
    choice('count', 'Item count', '100000', ['1000', '100000', '1000000']),
    choice('overscan', 'Overscan', '5', ['2', '5', '10']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemHeight: 32,
      overscan: Number(values.overscan),
    };
    element.data = Array.from({ length: Number(values.count) }, (_, id) => ({
      id,
      name: `Log line ${id + 1}`,
    }));
  },
});
