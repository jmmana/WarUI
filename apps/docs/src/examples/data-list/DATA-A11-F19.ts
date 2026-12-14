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
  id: 'DATA-A11-F19',
  title: 'Saved views manager',
  expected: 'Named views save the current state and apply it later.',
  controls: [check('seed', 'Seed a view', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.searchable = true;
    if (values.seed) list.saveView('Item 2 only');
    button('Search item 2 and save', () => {
      list.setSearchTerm('item 2');
      list.flushSearch();
      list.saveView('Item 2 only');
    });
    button('Apply first view', () => {
      const view = list.listViews()[0];
      if (view) list.applyView(view.id);
    });
    button('List views', () =>
      log(JSON.stringify(list.listViews().map((view) => view.name))),
    );
  },
});
