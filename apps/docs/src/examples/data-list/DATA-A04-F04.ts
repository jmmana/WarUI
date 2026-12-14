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
  id: 'DATA-A04-F04',
  title: 'Custom comparators per field',
  expected:
    'A comparator, value getter and nulls position customise ordering per field.',
  controls: [choice('nulls', 'Nulls position', 'last', ['first', 'last'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    list.items = people(20);
    list.sortFields = [
      { field: 'age', nullsPosition: values.nulls as 'first' | 'last' },
      {
        field: 'len',
        valueGetter: (item) => String((item as { name: string }).name).length,
        comparator: (a, b) => (a as number) - (b as number),
      },
    ];
    list.showSortSelector = true;
    list.sortModel = [{ field: 'age', direction: 'asc' }];
  },
});
