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
  id: 'DATA-A07-F11',
  title: 'Drop-zone indicators',
  expected:
    'A line shows where the item will land and turns to the denied style when it cannot.',
  controls: [check('indicator', 'Indicator', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks();
    list.reorderable = true;
    list.dropIndicator = !!values.indicator;
    list.canDrop = ({ target }) =>
      target === 0 ? 'The first slot is reserved' : true;
    list.addEventListener('dropRejected', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
