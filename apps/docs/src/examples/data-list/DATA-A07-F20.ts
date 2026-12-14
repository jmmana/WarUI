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
  id: 'DATA-A07-F20',
  title: 'External and native drag interop',
  expected:
    'Files or text dropped from outside become items, and dragged items export common formats.',
  controls: [
    choice('format', 'Export format', 'json', ['json', 'text', 'csv']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = tasks(5);
    list.reorderable = true;
    list.acceptExternal = true;
    list.dragExportFormats = [values.format as 'json' | 'text' | 'csv'];
    list.externalDropParser = (data) =>
      data
        .getData('text/plain')
        .split(String.fromCharCode(10))
        .filter(Boolean)
        .map((text) => ({
          id: nextId++,
          name: text,
          group: 'External',
          version: 1,
        }));
    list.addEventListener('externalDrop', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.items)),
    );
  },
});
