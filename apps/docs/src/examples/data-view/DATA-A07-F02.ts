import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F02',
  title: 'Single selection with optional deselect and required selection',
  expected:
    'With selectionRequired the selected item cannot be cleared, and deleting it selects the next item. Without it, clicking the selected item clears the selection.',
  controls: [choice('required', 'Selection required', 'off', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'single';
    element.selectionOptions = {
      selectionRequired: values.required === 'on',
      allowDeselect: true,
      defaultSelectedKeys: [1],
    };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Option ${id + 1}`,
    }));
  },
});
