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
  id: 'DATA-A11-F08',
  title: 'Reset and clear persisted state',
  expected: 'Reset returns to defaults and clearing removes the saved copy.',
  controls: [check('persist', 'Persist', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.searchable = true;
    list.stateKey = 'war-demo-data-list-a11-f08';
    list.setSearchTerm('item 5');
    list.flushSearch();
    button('Reset', () => list.resetState());
    button('Clear saved', () => list.clearPersistedState());
  },
});
