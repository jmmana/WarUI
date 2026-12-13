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
  id: 'DATA-A07-F07',
  title: 'Delete items with confirmation or undo toast',
  expected: 'Delete asks for confirmation or offers an undo toast.',
  controls: [choice('mode', 'Safety', 'undo', ['none', 'confirm', 'undo'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    list.historyLimit = 20;
    list.selectionMode = 'multiple';
    list.deleteConfirmation =
      values.mode === 'confirm'
        ? () => globalThis.confirm('Delete?')
        : undefined;
    list.undoToastMs = values.mode === 'undo' ? 5000 : 0;
    list.addEventListener('itemsDeleted', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.keys)),
    );
    button('Delete first two', () => void list.deleteItems([1, 2]));
  },
});
