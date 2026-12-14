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
  id: 'DATA-A11-F01',
  title: 'State snapshot: getState and setState',
  expected:
    'The whole view state serializes to an object and restores from it.',
  controls: [choice('search', 'Search', 'item 1', ['item 1', 'item 2'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.searchable = true;
    list.setSearchTerm(String(values.search));
    list.flushSearch();
    let saved: unknown;
    button('Get state', () => {
      saved = list.getState();
      log(JSON.stringify(saved));
    });
    button('Clear search', () => list.clearSearch());
    button('Set state', () => saved && list.setState(saved as never));
  },
});
