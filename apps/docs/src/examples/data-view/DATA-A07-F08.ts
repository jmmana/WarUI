import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F08',
  title: 'Controlled vs uncontrolled selection',
  expected:
    'In controlled mode the selection only changes when selectedKeys changes. Uncontrolled mode applies defaultSelectedKeys and manages itself.',
  controls: [
    choice('controlled', 'Controlled', 'off', ['on', 'off']),
    choice('controlledRejectOddKeys', 'Parent rejects odd keys', 'off', [
      'on',
      'off',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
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
      if (values.controlled !== 'on') return;
      const rejected =
        values.controlledRejectOddKeys === 'on' &&
        change.added.some((key) => Number(key) % 2 === 1);
      if (!rejected) element.selectedKeys = change.keys;
    };
    const edit = (keys: (string | number)[]): void => {
      element.selectedKeys = keys;
      log(JSON.stringify(keys));
    };
    button('Add key 5', () => edit([...new Set([...element.selectedKeys, 5])]));
    button('Remove key 5', () =>
      edit(element.selectedKeys.filter((key) => key !== 5)),
    );
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
      archived: id % 4 === 3,
    }));
  },
});
