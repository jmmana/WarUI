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
  id: 'DATA-A11-F13',
  title: 'Export scope and column control',
  expected: 'Export all, filtered or selected items and choose the columns.',
  controls: [choice('scope', 'Scope', 'selected', ['all', 'selected'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20);
    list.selectionMode = 'multiple';
    list.selectKeys([2, 4]);
    button('Export', () =>
      log(
        list.exportData({
          format: 'csv',
          scope: values.scope as 'all' | 'selected',
          fields: ['name', 'qty'],
        }),
      ),
    );
  },
});
