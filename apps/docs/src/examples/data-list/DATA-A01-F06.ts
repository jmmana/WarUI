import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F06',
  title: 'Inserts, updates, removals and moves',
  expected:
    'Every action emits a keyed diff. Random batch combines changes into one event. Optional animation respects reduced motion and announcements are opt-in.',
  controls: [
    check('animate', 'Animate changes'),
    check('announce', 'Announce changes'),
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'symbol';
    list.descriptionField = 'price';
    list.animateChanges = Boolean(values.animate);
    list.announceChanges = Boolean(values.announce);
    list.items = Array.from({ length: 15 }, (_, id) => ({
      id,
      symbol: `STK${id}`,
      price: 100 + id,
    }));
    let next = 15;
    list.addEventListener('itemsChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.diff, null, 2)),
    );
    button('Insert', () => {
      list.items = [
        ...list.items,
        { id: next++, symbol: `STK${next}`, price: 120 },
      ];
    });
    button('Update', () => {
      list.items = list.items.map((item, i) =>
        i
          ? item
          : { ...(item as object), price: Math.round(Math.random() * 200) },
      );
    });
    button('Remove', () => {
      list.items = list.items.slice(1);
    });
    button('Move', () => {
      if (list.items.length)
        list.items = [...list.items.slice(1), list.items[0]];
    });
    button('Random batch', () => {
      const rows = list.items.slice(1);
      if (rows.length)
        rows[0] = {
          ...(rows[0] as object),
          price: Math.round(Math.random() * 200),
        };
      rows.reverse();
      rows.push({ id: next++, symbol: `STK${next}`, price: 123 });
      list.items = rows;
    });
  },
});
