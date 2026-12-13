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
  id: 'DATA-A11-F20',
  title: 'Undo and redo of state changes',
  expected: 'State changes can be stepped back and forward.',
  controls: [check('keys', 'Enable', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.searchable = true;
    list.stateHistory = !!values.keys;
    button('Search item 2', () => {
      list.setSearchTerm('item 2');
      list.flushSearch();
    });
    button('Search item 3', () => {
      list.setSearchTerm('item 3');
      list.flushSearch();
    });
    button('Undo state', () => log(String(list.undoState())));
    button('Redo state', () => log(String(list.redoState())));
  },
});
