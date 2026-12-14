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
  id: 'DATA-A12-F17',
  title: 'Streaming SSR and progressive hydration',
  expected: 'Rows arrive in chunks and the list keeps working while it fills.',
  controls: [choice('chunk', 'Chunk size', '50', ['20', '50', '200'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = [];
    let loaded = 0;
    button('Stream next chunk', () => {
      const size = Number(values.chunk);
      list.applyOps(
        rows(loaded + size)
          .slice(loaded)
          .map((item) => ({ op: 'upsert' as const, item })),
      );
      loaded += size;
      log(`loaded ${loaded}`);
    });
  },
});
