import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F09',
  title: 'Incremental changes',
  expected:
    'Add, merge, replace, remove and upsert update the visible rows and selection without rebinding.',
  controls: [
    choice('position', 'Insert position', 'sorted', ['sorted', 'start', 'end']),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.insertPosition = values.position as 'sorted' | 'start' | 'end';
    element.compare = (a, b) => Number(b.id) - Number(a.id);
    element.data = products(10);
    element.selectedKeys = [1];
    let id = 10;
    element.onItemsChanged = (change) => log(JSON.stringify(change));
    button('Add item', () =>
      element.addItems({ id: ++id, name: `New product ${id}` }),
    );
    button('Update selected', () =>
      element.updateItems(
        element.selectedKeys.map((id) => ({ id, name: 'Updated product' })),
      ),
    );
    button('Remove selected', () => element.removeItems(element.selectedKeys));
    button('Upsert mixed', () =>
      element.upsertItems([
        { id: 1, name: 'Upserted product' },
        { id: ++id, name: 'Added product' },
      ]),
    );
  },
});
