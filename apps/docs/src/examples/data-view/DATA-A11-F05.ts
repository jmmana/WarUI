import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F05',
  title: 'Hover state appearance',
  expected:
    'Pointer movement highlights the configured scope only on hover-capable devices. Hover sits below the selection colour. none removes all hover feedback.',
  controls: [
    choice('hover', 'hoverMode', 'row', ['row', 'cell', 'both', 'none']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.keyField = 'id';
    element.theme = { hoverMode: values.hover as 'row' };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
  },
});
