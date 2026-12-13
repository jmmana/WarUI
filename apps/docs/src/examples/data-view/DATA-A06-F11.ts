import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F11',
  title: 'Dynamic measured item heights',
  expected:
    'Heights start from an estimate and are corrected after measuring, with no visible jump when items above the viewport change.',
  controls: [choice('estimate', 'Estimated size', '48', ['24', '48', '96'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'text' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemSize: 'dynamic',
      estimatedItemSize: Number(values.estimate),
      overscan: 4,
    };
    element.data = Array.from({ length: 50000 }, (_, id) => ({
      id,
      name: `Comment ${id + 1}`,
      text: 'word '.repeat(5 + ((id * 37) % 60)),
    }));
  },
});
