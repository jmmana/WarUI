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
  id: 'DATA-A12-F09',
  title: 'Web Worker sorting',
  expected:
    'Sorting a large list runs off the main thread when a worker is available.',
  controls: [check('worker', 'Use worker', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const data = rows(50000).map((row) => row.qty * 1000 + row.id);
    list.items = rows(20);
    list.performanceMode = values.worker ? 'full' : 'lite';
    button('Sort 50k numbers', async () => {
      const sorted = await list.runOffThread(
        (numbers: number[]) => [...numbers].sort((a, b) => a - b).slice(0, 3),
        data,
      );
      log(JSON.stringify(sorted));
    });
  },
});
