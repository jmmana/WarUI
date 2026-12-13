import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F20',
  title: 'RTL and writing-mode aware layouts',
  expected:
    'Logical properties mirror the layout and arrow keys follow the direction.',
  controls: [check('rtl', 'Right to left', true)],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(8);
    list.layout = 'grid';
    list.gridOptions = { columns: 3 };
    list.dir = values.rtl ? 'rtl' : 'ltr';
    list.addEventListener('directionChange', (event) =>
      log(
        `direction ${(event as CustomEvent<{ direction: string }>).detail.direction}`,
      ),
    );
  },
});
