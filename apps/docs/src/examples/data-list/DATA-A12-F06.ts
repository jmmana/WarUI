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
  id: 'DATA-A12-F06',
  title: 'Keyed diffing and stable item identity',
  expected: 'Reordering keeps item identity by key instead of by position.',
  controls: [check('key', 'Use itemKey', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20);
    list.itemKey = values.key ? 'id' : undefined;
    button('Reverse', () => {
      list.items = [...(list.items as Row[])].reverse();
    });
    list.addEventListener('itemsChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
