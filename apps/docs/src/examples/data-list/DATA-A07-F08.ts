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
  id: 'DATA-A07-F08',
  title: 'Undo/redo history for edits, adds, deletes and moves',
  expected:
    'Every change is recorded; transactions group several changes into one step.',
  controls: [choice('limit', 'History limit', '50', ['5', '50'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    list.keyboardMove = true;
    list.historyLimit = Number(values.limit);
    list.addEventListener('historyChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Move first down', () => list.moveItem(1, 3));
    button('Delete first', () => void list.deleteItems([1]));
    button('Two steps as one', () => {
      list.beginTransaction('Two moves');
      list.moveItem(2, 0);
      list.moveItem(3, 1);
      list.endTransaction();
    });
    button('Undo', () => list.undo());
    button('Redo', () => list.redo());
  },
});
