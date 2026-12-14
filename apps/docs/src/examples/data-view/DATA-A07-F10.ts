import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F10',
  title: 'Disabled and non-selectable items',
  expected:
    'Disabled items cannot be selected, are skipped by ranges and select-all, and report why through selection-rejected.',
  controls: [choice('controlled', 'Controlled', 'off', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      controlled: values.controlled === 'on',
      defaultSelectedKeys: [1],
      isItemDisabled: (item) => (item as { archived: boolean }).archived,
      nonSelectableReason: () => 'Archived items cannot be selected',
    };
    element.onSelectionChange = (change) => {
      if (values.controlled === 'on') element.selectedKeys = change.keys;
    };
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
      archived: id % 4 === 3,
    }));
  },
});
