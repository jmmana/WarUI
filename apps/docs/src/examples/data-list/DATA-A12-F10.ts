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
  id: 'DATA-A12-F10',
  title: 'Web Worker filtering with debounce and cancellation',
  expected: 'A newer filter cancels the one still running.',
  controls: [check('cancel', 'Cancel previous', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const data = rows(50000).map((row) => row.name);
    let controller: AbortController | undefined;
    list.items = rows(20);
    button('Filter "Item 4"', async () => {
      if (values.cancel) controller?.abort();
      controller = new AbortController();
      try {
        const hits = await list.runOffThread(
          (names: string[]) =>
            names.filter((name) => name.includes('Item 4')).length,
          data,
          controller.signal,
        );
        log(`${hits} matches`);
      } catch {
        log('cancelled');
      }
    });
  },
});
