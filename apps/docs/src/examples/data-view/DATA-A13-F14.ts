import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataViewState } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F14',
  title: 'Stable Identity and Incremental Updates',
  expected:
    'applyTransaction adds, updates and removes by stable id without rebuilding the list. Selection of removed items drops and the summary is reported.',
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
    button('Apply transaction', () =>
      log(
        JSON.stringify(
          store.applyTransaction({
            add: [{ id: 100 + items.length, name: 'New', qty: 1 }],
            update: [{ id: 1, name: 'Changed', qty: 9 }],
            remove: [2],
          }),
        ),
      ),
    );
  },
});
