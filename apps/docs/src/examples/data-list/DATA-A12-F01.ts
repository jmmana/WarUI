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
  id: 'DATA-A12-F01',
  title: 'Performance budgets and live metrics overlay',
  expected:
    'An overlay shows render time, DOM nodes and fps; exceeding a budget fires an event.',
  controls: [
    check('overlay', 'Overlay', true),
    choice('nodes', 'Node budget', '400', ['100', '400', '2000']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(500);
    list.virtualize = true;
    list.viewportCount = 30;
    list.perfOverlay = !!values.overlay;
    list.perfBudget = { maxDomNodes: Number(values.nodes) };
    list.addEventListener('perfBudgetExceeded', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Check budget', () => log(JSON.stringify(list.checkPerfBudget())));
  },
});
