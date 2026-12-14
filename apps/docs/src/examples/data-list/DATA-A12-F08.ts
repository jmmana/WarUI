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
  id: 'DATA-A12-F08',
  title: 'High-frequency delta updates',
  expected:
    'Upserts, removals and moves from a stream apply without rebuilding the list.',
  controls: [choice('rate', 'Updates per tick', '20', ['5', '20', '100'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(500);
    button('Apply tick', () =>
      log(
        JSON.stringify(
          list.applyOps(
            Array.from({ length: Number(values.rate) }, (_, i) => ({
              op: 'upsert' as const,
              item: {
                id: 1 + i * 3,
                name: `Live ${i}`,
                group: 'Beta',
                qty: Math.round(Math.random() * 100),
              },
            })),
          ),
        ),
      ),
    );
  },
});
