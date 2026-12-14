import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F08',
  title: 'Mutable updates and batching',
  expected:
    'Mutation alone does not render. Notification updates only the affected row; batching coalesces changes into a frame.',
  controls: [check('batch', 'Batch ticker updates', true)],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.updateMode = 'mutable';
    element.data = products(200);
    element.onRowsRendered = (keys) => log(`Rendered keys: ${keys.join(', ')}`);
    button('Mutate without notify', () => {
      element.items[0]!.price = Number(element.items[0]!.price) + 1;
    });
    button('Mutate and notify', () => {
      element.setItemField(1, 'price', Number(element.items[0]!.price) + 1);
    });
    let ticking = false;
    const tick = () => {
      if (!ticking || !element.isConnected) return;
      const update = () => {
        for (let i = 0; i < 10; i++)
          element.setItemField(
            i + 1,
            'price',
            Number(element.items[i]!.price) + 1,
          );
      };
      if (values.batch) element.batchUpdates(update);
      else update();
      setTimeout(tick, 100);
    };
    button('Toggle ticker (100 updates/sec)', () => {
      ticking = !ticking;
      if (ticking) tick();
    });
  },
});
