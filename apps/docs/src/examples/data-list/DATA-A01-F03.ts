import { choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F03',
  title: 'Stable item keys',
  expected:
    'Select and focus task 3, then shuffle. Stable keys preserve its identity. Index mode keeps the selected position; duplicate keys report a collision.',
  controls: [
    choice('key', 'Key mode', 'field', ['field', 'function', 'index']),
  ],
  setup(list, values, log, button) {
    list.items = Array.from({ length: 20 }, (_, id) => ({
      id,
      text: `Task ${id + 1}`,
    }));
    list.textField = 'text';
    list.itemKey =
      values.key === 'field'
        ? 'id'
        : values.key === 'function'
          ? (item) => (item as { id: number }).id
          : undefined;
    list.selectedKeys = [2];
    if (values.key === 'index')
      log('Warning: index keys track positions, not task identity.');
    list.addEventListener('keyCollision', (event) =>
      log(`keyCollision: ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('Focus selected task', () => {
      list.shadowRoot
        ?.querySelectorAll<HTMLElement>('[role="listitem"]')[2]
        ?.focus();
    });
    button('Shuffle items', () => {
      const rows = [...list.items];
      for (let i = rows.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
      list.items = rows;
    });
    button('Inject a duplicate key', () => {
      list.items = [...list.items, { id: 2, text: 'Duplicate task 3' }];
    });
    button('Look up selected key', () =>
      log(JSON.stringify(list.getItemByKey(list.selectedKeys[0] ?? ''))),
    );
  },
});
