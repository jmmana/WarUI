import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = { id: number; name: string; group: string; qty: number };
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A12-F07',
  title: 'Batched updates and transactions',
  expected: 'A burst of changes applies as one render and one history step.',
  controls: [choice('size', 'Burst size', '200', ['50', '200', '1000'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(50);
    list.historyLimit = 10;
    button('Apply burst', () =>
      list.transaction(() => {
        list.applyOps(
          Array.from({ length: Number(values.size) }, (_, i) => ({
            op: 'upsert' as const,
            item: { id: 1000 + i, name: `New ${i}`, group: 'Alpha', qty: i },
          })),
        );
      }),
    );
    button('Undo burst', () => list.undo());
  },
});
