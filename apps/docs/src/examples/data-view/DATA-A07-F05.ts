import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F05',
  title: 'Checkbox selection mode',
  expected:
    'Each item has a checkbox. Clicking it toggles the item and Shift extends a range.',
  controls: [
    choice('behavior', 'Plain click', 'replace', ['replace', 'toggle']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      selectionBehavior: values.behavior as 'replace' | 'toggle',
    };
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});
