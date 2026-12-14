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
  id: 'DATA-A12-F05',
  title: 'Memoized item rendering',
  expected: 'Only items whose data changed are rendered again.',
  controls: [check('template', 'Count renders', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    let renders = 0;
    list.items = rows(200);
    if (values.template)
      list.itemTemplate = (item) => {
        renders++;
        return `${(item as Row).name} (render ${renders})`;
      };
    button('Change one item', () => {
      const next = [...(list.items as Row[])];
      next[3] = { ...next[3]!, qty: 99 };
      list.items = next;
      log(`renders so far: ${renders}`);
    });
  },
});
