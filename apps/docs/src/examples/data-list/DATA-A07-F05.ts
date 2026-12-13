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
  id: 'DATA-A07-F05',
  title: 'Add new item workflow',
  expected:
    'Adding creates a draft item at the chosen position; cancelling removes it.',
  controls: [
    choice('position', 'Position', 'end', ['start', 'end']),
    check('remove', 'Remove on cancel', true),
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
    list.addPosition = values.position as 'start' | 'end';
    list.removeOnCancelIfNew = !!values.remove;
    list.newItemFactory = () => ({
      id: nextId++,
      name: 'New task',
      group: 'Alpha',
      version: 1,
    });
    list.addEventListener('itemAdded', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.key)),
    );
    button('Add item', () => list.addItem());
  },
});
