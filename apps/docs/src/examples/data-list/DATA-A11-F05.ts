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
  id: 'DATA-A11-F05',
  title: 'Custom persistence adapter',
  expected: 'A custom adapter stores state anywhere, for example memory.',
  controls: [check('adapter', 'Use adapter', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const store = new Map<string, string>();
    list.items = rows(30);
    list.searchable = true;
    if (values.adapter)
      list.stateAdapter = {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => {
          store.set(key, value);
          log(`saved ${key}`);
        },
      };
    list.stateKey = 'demo';
    list.setSearchTerm('item 2');
    list.flushSearch();
  },
});
