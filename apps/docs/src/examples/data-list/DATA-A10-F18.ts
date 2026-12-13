import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = {
  id: number;
  name: string;
  group: string;
  qty: number;
  status: string;
};
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
    status: ['active', 'paused', 'done'][i % 3]!,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A10-F18',
  title: 'Nested and scoped themes',
  expected: 'A theme set on a list applies to it only, not to its siblings.',
  controls: [choice('theme', 'Theme', 'dark', ['light', 'dark'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(5);
    list.theme = values.theme as 'light' | 'dark';
  },
});
