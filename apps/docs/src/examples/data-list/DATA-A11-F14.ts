import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = {
  id: number;
  name: string;
  group: string;
  qty: number;
  status: string;
};
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
    status: ['active', 'paused', 'done'][i % 3]!,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A11-F14',
  title: 'Large and server-side export with progress and cancel',
  expected: 'A chunked export reports progress and can be cancelled.',
  controls: [choice('size', 'Rows', '5000', ['1000', '5000'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(5);
    const controller = new AbortController();
    button('Export', async () => {
      const result = await list.exportAll({
        format: 'csv',
        total: Number(values.size),
        chunkSize: 500,
        signal: controller.signal,
        load: async (offset, limit) =>
          rows(limit).map((row) => ({ ...row, id: offset + row.id })),
        onProgress: (done, total) => log(`${done}/${total}`),
      });
      log(
        result.cancelled
          ? 'cancelled'
          : `done: ${result.text.length} characters`,
      );
    });
    button('Cancel', () => controller.abort());
  },
});
