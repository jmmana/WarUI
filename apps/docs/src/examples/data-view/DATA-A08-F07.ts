import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F07',
  title: 'Create new items',
  expected:
    'Add inserts a draft at the configured position and opens its editor. Commit emits item-create; cancelling an untouched draft removes it and leaves no change.',
  controls: [
    choice('newItemPosition', 'New item position', 'top', [
      'top',
      'bottom',
      'afterFocused',
    ]),
    choice('discardEmptyNew', 'Discard untouched draft', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['name'],
      newItemPosition: values.newItemPosition as 'top',
      discardEmptyNew: values.discardEmptyNew !== 'off',
      newItemDefaults: { name: '' },
    };
    element.addEventListener('war-item-create', (event) =>
      log(`created ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Note ${id + 1}`,
    }));
    button('New note', () => element.addItem());
  },
});
