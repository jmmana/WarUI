import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataViewState } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F12',
  title: 'State Snapshot, Serialization and Restore',
  expected:
    'serialize writes a versioned snapshot. restore applies it, runs migrateState for old versions and rejects malformed text.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    const items = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Row ${id}`,
      qty: (id * 7) % 5,
    }));
    const store = createDataViewState({
      items,
      columns: [{ field: 'name' }, { field: 'qty' }],
      getItemId: (item) => item.id,
    });
    const paint = () =>
      (element.data = store.getRowModel().map((row) => row.item));
    store.subscribe(paint);
    paint();
    let saved = store.serialize();
    button('Sort and serialize', () => {
      store.setSort([{ field: 'qty', direction: 'asc' }]);
      saved = store.serialize();
      log(saved);
    });
    button('Reset then restore', () => {
      store.setSort([]);
      log(String(store.restore(saved)));
    });
  },
});
