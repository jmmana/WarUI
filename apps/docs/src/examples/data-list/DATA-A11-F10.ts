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
  id: 'DATA-A11-F10',
  title: 'CSV export',
  expected: 'The visible items export as CSV with safe cells.',
  controls: [check('bom', 'Add BOM', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20).map((row) =>
      row.id === 3 ? { ...row, name: '=SUM(A1)' } : row,
    );
    button('Export CSV', () =>
      log(list.exportData({ format: 'csv', bom: !!values.bom })),
    );
  },
});
