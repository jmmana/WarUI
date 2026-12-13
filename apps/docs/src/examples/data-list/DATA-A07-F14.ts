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
  id: 'DATA-A07-F14',
  title: 'Drag and drop between lists',
  expected: 'Items move between two lists that share a drag group.',
  controls: [choice('effect', 'Drop effect', 'move', ['move', 'copy'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const other = list.ownerDocument.createElement(
      'war-data-list',
    ) as unknown as typeof list;
    other.itemKey = 'id';
    other.textField = 'name';
    other.items = [{ id: 100, name: 'Other 1', group: 'Beta', version: 1 }];
    other.reorderable = true;
    other.dragGroup = 'tasks';
    list.items = tasks(5);
    list.reorderable = true;
    list.dragGroup = 'tasks';
    list.dropEffect = values.effect as 'move' | 'copy';
    list.after(other);
    list.addEventListener('itemTransferOut', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.keys)),
    );
  },
});
