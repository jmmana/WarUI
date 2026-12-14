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
  id: 'DATA-A12-F12',
  title: 'DOM node recycling and memory budget',
  expected:
    'The rendered window stays within a node budget however long the list is.',
  controls: [choice('window', 'Rendered rows', '25', ['10', '25', '60'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20000);
    list.virtualize = true;
    list.viewportCount = Number(values.window);
    list.perfOverlay = true;
    button('Node count', () => log(String(list.getPerfMetrics().domNodes)));
  },
});
