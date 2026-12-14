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
  id: 'DATA-A12-F13',
  title: 'Scroll-aware deferred rendering',
  expected: 'Metrics show the cost of scrolling through rich rows.',
  controls: [check('rich', 'Rich rows', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(2000);
    list.virtualize = true;
    list.viewportCount = 30;
    if (values.rich)
      list.itemTemplate = (item) =>
        `${(item as Row).name} — ${'detail '.repeat(8)}`;
    list.perfOverlay = true;
  },
});
