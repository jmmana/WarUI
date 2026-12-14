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
  id: 'DATA-A11-F17',
  title: 'Programmatic control API',
  expected: 'Every state change is available as a method.',
  controls: [check('log', 'Log calls', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.searchable = true;
    button('Search', () => {
      list.setSearchTerm('item 1');
      list.flushSearch();
    });
    button('Select all', () => list.selectAll());
    button('Sort', () => list.setSort([{ field: 'name', direction: 'desc' }]));
    button('State', () => log(JSON.stringify(list.getState())));
  },
});
