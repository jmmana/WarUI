import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = { id: number; name: string; group: string; qty: number };
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A12-F16',
  title: 'Hydration safety and mismatch detection',
  expected: 'Comparing signatures finds the first row that differs.',
  controls: [check('tamper', 'Tamper with server data', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.addEventListener('hydrationMismatch', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Check hydration', () => {
      const sig = list.getHydrationSignature(10);
      log(
        JSON.stringify(
          list.checkHydration(values.tamper ? sig.replace('4', '40') : sig, 10),
        ),
      );
    });
  },
});
