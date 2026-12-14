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
  id: 'DATA-A07-F13',
  title: 'Multi-item drag',
  expected: 'Selected items move together keeping their relative order.',
  controls: [check('multi', 'Multi drag', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks(12);
    list.reorderable = true;
    list.selectionMode = 'multiple';
    list.multiDrag = !!values.multi;
    list.addEventListener('itemsReorder', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.keys)),
    );
  },
});
