import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

const cities = ['Paris', 'Berlin', 'Rome', 'Madrid', 'Lisbon'];
const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name:
      ['Émile', 'emma', 'Zoe', 'Item 10', 'Item 2', 'Ana', 'Álvaro', 'Bruno'][
        i % 8
      ] + (i >= 8 ? ` ${i}` : ''),
    city: cities[i % cities.length]!,
    age: i % 7 === 3 ? null : 18 + ((i * 7) % 40),
  }));
const logQuery = (
  list: { addEventListener: (n: string, f: (e: Event) => void) => void },
  log: (m: string) => void,
) =>
  list.addEventListener('queryChange', (event) => {
    log(
      JSON.stringify((event as CustomEvent<{ query: unknown }>).detail.query),
    );
  });
const fields = [
  { field: 'name', label: 'Name' },
  { field: 'city', label: 'City' },
  { field: 'age', label: 'Age', nullsPosition: 'last' as const },
];
void fields;

export default datalistExample({
  id: 'DATA-A04-F03',
  title: 'Multi-field sorting with priority',
  expected:
    'Fields apply in priority order and can be added, removed or moved.',
  controls: [
    { name: 'max', label: 'Max sort fields', type: 'number', default: 3 },
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    list.items = people(30);
    list.sortFields = fields;
    list.multiSort = true;
    list.maxSortFields = Number(values.max);
    list.setSort([
      { field: 'city', direction: 'asc' },
      { field: 'name', direction: 'desc' },
    ]);
    logQuery(list, log);
    button('Add age', () => list.addSortField('age'));
    button('Remove city', () => list.removeSortField('city'));
    button('Move name first', () => list.moveSortField('name', 0));
  },
});
