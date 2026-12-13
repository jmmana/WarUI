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
  id: 'DATA-A07-F01',
  title: 'Inline item editing with keyboard and pointer triggers',
  expected:
    'Double-click or press F2 to edit; Enter commits and Escape cancels.',
  controls: [
    choice('trigger', 'Trigger', 'dblclick', ['dblclick', 'enter', 'manual']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    list.editTrigger = values.trigger as 'dblclick' | 'enter' | 'manual';
    for (const name of ['itemEditStart', 'itemEditCommit', 'itemEditCancel'])
      list.addEventListener(name, (event) =>
        log(`${name}: ${JSON.stringify((event as CustomEvent).detail.key)}`),
      );
    button('Edit first item', () => list.beginEdit(1));
  },
});
