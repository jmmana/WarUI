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
  id: 'DATA-A04-F20',
  title: 'Server-side sorting, filtering and searching',
  expected:
    'Queries are delegated to the server and the result is applied with setServerResult.',
  controls: [
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 400 },
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    const all = people(300);
    list.searchable = true;
    list.items = all.slice(0, 20);
    list.executionMode = 'server';
    list.addEventListener('queryRequest', (event) => {
      const d = (event as CustomEvent<{ requestId: number; search: string }>)
        .detail;
      log(`request ${d.requestId} for "${d.search}"`);
      setTimeout(
        () =>
          list.setServerResult({
            requestId: d.requestId,
            total: all.length,
            items: all
              .filter((p) =>
                p.name.toLowerCase().includes(d.search.toLowerCase()),
              )
              .slice(0, 20),
          }),
        Number(values.latency),
      );
    });
  },
});
