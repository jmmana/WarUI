import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F08',
  title: 'Controlled vs uncontrolled selection',
  expected:
    'In controlled mode the selection only changes when selectedKeys changes. Uncontrolled mode applies defaultSelectedKeys and manages itself.',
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
