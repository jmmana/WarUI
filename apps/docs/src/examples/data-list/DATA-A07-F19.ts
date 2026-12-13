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
  id: 'DATA-A07-F19',
  title: 'Sync conflict detection and resolution',
  expected:
    'A newer server version triggers a conflict that a resolver or the user settles.',
  controls: [
    choice('resolution', 'Resolver', 'ask', [
      'ask',
      'keep-local',
      'keep-server',
      'merge',
    ]),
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
    list.versionField = 'version';
    list.keyboardMove = true;
    if (values.resolution !== 'ask')
      list.conflictResolver = () =>
        values.resolution as 'keep-local' | 'keep-server' | 'merge';
    let first = true;
    list.syncHandler = async (change) => {
      await wait(200);
      if (first && change.item) {
        first = false;
        return {
          conflict: {
            ...(change.item as Task),
            name: 'Changed on server',
            version: 2,
          },
        };
      }
      return undefined;
    };
    list.addEventListener('syncConflict', () => log('conflict'));
    button('Edit and save first', async () => {
      list.beginEdit(1);
      await list.commitEdit();
    });
  },
});
