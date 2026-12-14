import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Task = { id: number; name: string; group: string; version: number };
const tasks = (count = 8): Task[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Task ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    version: 1,
  }));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let nextId = 1000;
void tasks;
void wait;
void nextId;

export default datalistExample({
  id: 'DATA-A07-F06',
  title: 'Insert item above or below a position',
  expected: 'Insert before or after an item with a button or Ctrl+Enter.',
  controls: [check('shortcuts', 'Shortcuts', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    list.insertShortcuts = !!values.shortcuts;
    list.newItemFactory = () => ({
      id: nextId++,
      name: 'Inserted',
      group: 'Beta',
      version: 1,
    });
    button('Insert above first', () => list.insertItem(0));
    button('Insert below first', () => list.insertItem(1));
  },
});
