import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F14',
  title: 'Unstyled / headless mode',
  expected:
    'Unstyled mode drops all colour, typography, border and shadow CSS and keeps structural layout. ARIA and keyboard handling are unchanged. getRowProps merges user handlers.',
  controls: [choice('unstyled', 'unstyled', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.theme = { hoverMode: 'row', unstyled: values.unstyled === 'on' };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    log(JSON.stringify(Object.keys(element.getRowProps(1))));
  },
});
