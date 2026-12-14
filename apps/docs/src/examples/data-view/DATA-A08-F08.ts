import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F08',
  title: 'Delete with confirmation dialog',
  expected:
    'Deleting opens an alertdialog naming the item or the count, focused on Cancel. Confirm removes the items and focuses the nearest remaining item; soft delete strikes them instead.',
  controls: [
    choice('confirmDelete', 'Confirm delete', 'on', ['on', 'off']),
    choice('deleteKey', 'Delete key', 'on', ['on', 'off']),
    choice('softDelete', 'Soft delete', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.editing = {
      editableFields: ['name'],
      confirmDelete: values.confirmDelete !== 'off',
      deleteKey: values.deleteKey !== 'off',
      softDelete: values.softDelete === 'on',
    };
    element.addEventListener('war-items-delete', (event) =>
      log(`deleted ${String((event as CustomEvent).detail.keys)}`),
    );
    element.data = Array.from({ length: 16 }, (_, id) => ({
      id,
      name: `Photo ${id + 1}`,
    }));
    button('Delete selected', () => element.deleteItems());
  },
});
