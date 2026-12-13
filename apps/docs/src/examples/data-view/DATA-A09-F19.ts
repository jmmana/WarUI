import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F19',
  title: 'Forced-colors and high-contrast compliance',
  expected:
    'Under forced-colors, items gain borders, the focus ring and selection use outlines, a check marks selected items and icons follow the text colour.',
  controls: [
    choice('selection', 'selectionMode', 'multiple', ['single', 'multiple']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['selection-mode', String(values.selection)],
  ],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = { label: 'Cards', announcer: 'off' };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
      disabled: id === 3,
    }));
    log('Emulate forced-colors: active in the browser to inspect borders.');
  },
});
