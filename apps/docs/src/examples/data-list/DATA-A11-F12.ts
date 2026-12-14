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
  id: 'DATA-A11-F12',
  title: 'Excel-compatible export',
  expected: 'An HTML table that Excel opens keeps numbers numeric.',
  controls: [check('download', 'Download file', false)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(5);
    button('Export Excel', () => {
      const text = list.exportData({ format: 'excel' });
      log(text.slice(0, 120));
      if (values.download)
        list.downloadExport({ format: 'excel', filename: 'items.xls' });
    });
  },
});
