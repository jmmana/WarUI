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
  id: 'DATA-A12-F19',
  title: 'Performance-testing harness',
  expected: 'Metrics and budgets can be asserted from a test.',
  controls: [choice('render', 'Render budget (ms)', '50', ['1', '50'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(1000);
    list.perfBudget = { maxRenderMs: Number(values.render) };
    list.profile = true;
    button('Assert budget', () => log(JSON.stringify(list.checkPerfBudget())));
  },
});
