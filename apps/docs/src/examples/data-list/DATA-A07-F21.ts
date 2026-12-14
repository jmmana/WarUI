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
  id: 'DATA-A07-F21',
  title: 'Editing and reordering in virtualized lists',
  expected: 'Editing and moving work while only a window of rows is rendered.',
  controls: [check('virtual', 'Virtualize', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks(2000);
    list.editable = true;
    list.keyboardMove = true;
    list.virtualize = !!values.virtual;
    list.viewportCount = 25;
    button('Move item 5 to 1500', () => list.moveItem(5, 1500));
    button('Scroll to 1500', () =>
      list.scrollToItem(1500, { align: 'center' }),
    );
    button('Edit item 20', () => list.beginEdit(20));
  },
});
