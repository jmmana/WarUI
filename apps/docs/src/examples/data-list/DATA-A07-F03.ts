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
  id: 'DATA-A07-F03',
  title: 'Synchronous field validation with inline errors',
  expected: 'Invalid values show an inline error and block the commit.',
  controls: [
    choice('validate', 'Validate on', 'input', ['input', 'blur', 'commit']),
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
    list.validateOn = values.validate as 'input' | 'blur' | 'commit';
    list.validators = {
      name: (value) =>
        String(value).trim() === ''
          ? 'Name is required'
          : String(value).length > 12
            ? 'At most 12 characters'
            : undefined,
    };
    list.addEventListener('itemValidationError', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.errors)),
    );
    button('Edit first item', () => list.beginEdit(1));
  },
});
