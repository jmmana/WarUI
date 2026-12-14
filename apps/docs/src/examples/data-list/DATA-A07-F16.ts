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
  id: 'DATA-A07-F16',
  title: 'Drag and drop constraints and accept rules',
  expected: 'Rules decide what may be dragged and where it may be dropped.',
  controls: [choice('max', 'Max items', '8', ['6', '8', '12'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks(6);
    list.reorderable = true;
    list.dragGroup = 'tasks';
    list.maxItems = Number(values.max);
    list.canDragItem = (item) => (item as Task).group !== 'Gamma';
    list.canDrop = ({ target }) => (target === 0 ? false : true);
    list.rejectionMessage = 'This item cannot go there';
    list.addEventListener('dropRejected', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
