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
  id: 'DATA-A12-F02',
  title: 'Fixed-height windowed virtualization',
  expected:
    'Only a window of fixed-height rows is rendered out of a very large list.',
  controls: [choice('count', 'Items', '100000', ['10000', '100000'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(Number(values.count));
    list.virtualize = true;
    list.viewportCount = 30;
    list.sizeMode = 'fixed';
    list.itemSize = 40;
    list.perfOverlay = true;
  },
});
