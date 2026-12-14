import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataViewState } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F11',
  title: 'Headless State API',
  expected:
    'createDataViewState holds sort, filter and selection without a DOM. getRowModel, getHeaderModel and getA11yProps feed any renderer. subscribe reports every change.',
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
    store.subscribe((state) =>
      log(JSON.stringify({ sort: state.sort, filter: state.filter })),
    );
    button('Sort qty desc', () =>
      store.setSort([{ field: 'qty', direction: 'desc' }]),
    );
    button('Filter Row 3', () => store.setFilter('Row 3'));
    button('Clear', () => {
      store.setFilter('');
      store.setSort([]);
    });
  },
});
