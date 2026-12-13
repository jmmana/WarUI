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
  id: 'DATA-A04-F13',
  title: 'Filter builder with nested groups',
  expected: 'Nested AND, OR and NOT groups evaluate and validate.',
  controls: [{ name: 'depth', label: 'Max depth', type: 'number', default: 3 }],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    list.items = people(40);
    list.filterBuilder = { maxDepth: Number(values.depth), allowNot: true };
    const model = {
      logic: 'or' as const,
      children: [
        { field: 'city', operator: 'equals', value: 'Paris' },
        {
          logic: 'and' as const,
          children: [
            { field: 'city', operator: 'equals', value: 'Rome' },
            { field: 'age', operator: 'gt', value: 30 },
          ],
        },
      ],
    };
    list.setFilter(model);
    log(`problems: ${list.validateFilterModel().length}`);
  },
});
