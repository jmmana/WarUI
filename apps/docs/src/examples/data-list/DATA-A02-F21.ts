import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { registerLayout } from '@warlockcode/warui';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F21',
  title: 'Custom layout strategy plug-in API',
  expected:
    'A registered strategy supplies column measuring, placement, navigation and the list role.',
  controls: [{ name: 'columns', label: 'Columns', type: 'number', default: 2 }],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(8);
    registerLayout('pairs', {
      measure: () => ({ columns: Number(values.columns), gap: 8 }),
      place: (index, columns) => ({
        column: index % columns,
        row: Math.floor(index / columns),
      }),
      role: 'list',
    });
    list.layout = 'pairs';
    log('layout pairs registered');
  },
});
