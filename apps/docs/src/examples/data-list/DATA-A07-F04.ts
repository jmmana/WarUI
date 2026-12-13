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
  id: 'DATA-A07-F04',
  title: 'Asynchronous validation with pending state',
  expected:
    'An async validator runs after a debounce and shows a pending status.',
  controls: [choice('delay', 'Debounce (ms)', '300', ['0', '300', '800'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    list.validateOn = 'input';
    list.asyncDebounceMs = Number(values.delay);
    list.validators = {
      name: async (value, _item, context) => {
        await wait(400);
        return context.signal.aborted
          ? undefined
          : String(value) === 'Task 2'
            ? 'Name already taken'
            : undefined;
      },
    };
    list.addEventListener('validationPending', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Edit first item', () => list.beginEdit(1));
  },
});
