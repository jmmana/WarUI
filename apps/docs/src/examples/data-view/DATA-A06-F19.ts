import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F19',
  title: 'Keyboard navigation and focus retention in virtualized views',
  expected:
    'Arrow keys, Home, End and Page keys move the focused row across 100,000 items, and the focused row is never unmounted.',
  controls: [choice('wrap', 'Wrap', 'off', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemHeight: 40,
      keepFocusedRendered: true,
    };
    element.keyboardNavigation = {
      enabled: true,
      pageRows: 10,
      wrap: values.wrap === 'on',
    };
    element.data = Array.from({ length: 100000 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});
