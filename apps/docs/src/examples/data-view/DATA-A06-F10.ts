import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F10',
  title: 'Variable item heights via a size function',
  expected:
    'The scrollbar reflects the summed heights of headers and rows, and offsets are looked up with a prefix-sum index.',
  controls: [
    choice('pattern', 'Pattern', 'alternating', ['uniform', 'alternating']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      overscan: 4,
      itemSize: (index) =>
        values.pattern === 'alternating' && index % 8 === 0 ? 40 : 64,
    };
    element.data = Array.from({ length: 200000 }, (_, id) => ({
      id,
      name: `Transaction ${id + 1}`,
    }));
  },
});
