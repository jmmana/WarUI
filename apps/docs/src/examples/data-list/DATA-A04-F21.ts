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
  id: 'DATA-A04-F21',
  title: 'Server-mode cancellation and recovery',
  expected:
    'Newer requests cancel older ones, stale answers are ignored and failures can be retried.',
  controls: [check('fail', 'Fail first request', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'city';
    let calls = 0;
    list.searchable = true;
    list.items = people(10);
    list.executionMode = 'server';
    list.addEventListener('queryRequest', (event) => {
      const d = (
        event as CustomEvent<{ requestId: number; signal: AbortSignal }>
      ).detail;
      calls++;
      d.signal.addEventListener('abort', () =>
        log(`request ${d.requestId} cancelled`),
      );
      setTimeout(() => {
        if (d.signal.aborted) return;
        if (values.fail && calls === 1)
          list.setServerError(new Error('Server unavailable'), d.requestId);
        else list.setServerResult({ requestId: d.requestId, items: people(5) });
      }, 300);
    });
    button('Retry', () => list.retryQuery());
  },
});
