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
  id: 'DATA-A07-F18',
  title: 'Batch commit mode with dirty tracking',
  expected:
    'Changes accumulate until saved or discarded; a dirty badge shows meanwhile.',
  controls: [check('indicator', 'Dirty indicator', true)],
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
    list.commitMode = 'batch';
    list.dirtyIndicator = !!values.indicator;
    list.batchSyncHandler = async () => wait(300);
    list.addEventListener('dirtyChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.dirty)),
    );
    button('Move first down', () => list.moveItem(1, 3));
    button('Delete second', () => void list.deleteItems([2]));
    button('Save', () => void list.saveChanges());
    button('Discard', () => list.discardChanges());
    button('Show changes', () => log(JSON.stringify(list.getChanges())));
  },
});
