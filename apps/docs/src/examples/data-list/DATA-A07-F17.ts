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
  id: 'DATA-A07-F17',
  title: 'Immediate commit mode with server sync hooks',
  expected:
    'Each change syncs at once; a failure rolls the optimistic change back.',
  controls: [check('fail', 'Server fails', true)],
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
    list.commitMode = 'immediate';
    list.optimistic = true;
    list.syncHandler = async () => {
      await wait(400);
      if (values.fail) throw new Error('Server rejected');
      return undefined;
    };
    for (const name of ['itemSyncing', 'syncSuccess', 'syncError', 'rollback'])
      list.addEventListener(name, () => log(name));
    button('Move first to end', () => list.moveItem(1, 7));
  },
});
