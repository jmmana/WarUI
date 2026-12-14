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
  id: 'DATA-A12-F03',
  title: 'Variable-height virtualization with measurement cache',
  expected: 'Rows of different heights are measured once and remembered.',
  controls: [check('measure', 'Measure rows', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(3000).map((row) => ({
      ...row,
      name: `${row.name} ${'text '.repeat(row.id % 10)}`,
    }));
    list.virtualize = true;
    list.viewportCount = 30;
    list.sizeMode = values.measure ? 'variable' : 'fixed';
    list.estimatedItemSize = 48;
    button('Remeasure', () => list.remeasure());
  },
});
