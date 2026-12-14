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
  id: 'DATA-A07-F15',
  title: 'Transfer-list pattern',
  expected: 'Move selected or all items between two lists with buttons.',
  controls: [check('multi', 'Multiple selection', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const target = list.ownerDocument.createElement(
      'war-data-list',
    ) as unknown as typeof list;
    target.itemKey = 'id';
    target.textField = 'name';
    target.items = [];
    list.items = tasks(6);
    list.selectionMode = values.multi ? 'multiple' : 'single';
    list.transferPair = target;
    list.after(target);
    button('Move selected', () => log(String(list.moveSelected())));
    button('Move all', () => log(String(list.moveAll())));
    list.addEventListener('transferChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
