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
  id: 'DATA-A07-F02',
  title: 'Custom edit-form templates',
  expected:
    'A template replaces the default input with a custom form bound to the draft.',
  controls: [check('form', 'Custom form', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.editable = true;
    if (values.form)
      list.editTemplate = (draft, context) =>
        `Editing ${(draft as Task).name} (new: ${context.isNew})`;
    button('Edit first item', () => list.beginEdit(1));
    button('Commit', () => void list.commitEdit());
    button('Cancel', () => list.cancelEdit());
  },
});
