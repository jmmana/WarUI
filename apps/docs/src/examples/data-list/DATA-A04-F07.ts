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
  id: 'DATA-A04-F07',
  title: 'Debounced search with pending indicator',
  expected:
    'Typing waits for the debounce, shows a pending indicator and respects the minimum length.',
  controls: [
    { name: 'ms', label: 'Debounce (ms)', type: 'number', default: 300 },
    { name: 'min', label: 'Min length', type: 'number', default: 2 },
    check('enter', 'Search on Enter', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    list.items = people(40);
    list.searchable = true;
    list.searchFields = ['name', 'city'];
    list.searchDebounceMs = Number(values.ms);
    list.searchMinLength = Number(values.min);
    list.searchOnEnter = !!values.enter;
    list.addEventListener('searchChange', (event) =>
      log(`search: ${(event as CustomEvent<{ term: string }>).detail.term}`),
    );
    button('Flush', () => list.flushSearch());
  },
});
