import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const rowsOf = (count: number, label = 'Row') =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${label} ${i + 1}`,
    group: i % 3,
  }));
void html;
const logSelection = (
  list: { addEventListener: (n: string, f: (e: Event) => void) => void },
  log: (m: string) => void,
) =>
  list.addEventListener('selectionChange', (event) => {
    const d = (
      event as CustomEvent<{ keys: number[]; reason: string; source: string }>
    ).detail;
    log(
      `${d.keys.length} selected [${d.keys.slice(0, 8).join(', ')}] (${d.reason}, ${d.source})`,
    );
  });

export default datalistExample({
  id: 'DATA-A03-F14',
  title: 'Selection limits and change veto',
  expected:
    'Selecting beyond the limit is blocked and reported; a veto can refuse or rewrite a change.',
  controls: [
    { name: 'max', label: 'Max selection', type: 'number', default: 4 },
    { name: 'min', label: 'Min selection', type: 'number', default: 0 },
    check('brand', 'Disallow mixing brands', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(20, 'Laptop');
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.maxSelection = Number(values.max);
    list.minSelection = Number(values.min);
    if (values.brand)
      list.beforeSelectionChange = ({ proposed }) =>
        new Set(proposed.map((k) => (k as number) % 2)).size <= 1;
    list.addEventListener('selectionLimit', (event) =>
      log(`limit ${(event as CustomEvent<{ limit: string }>).detail.limit}`),
    );
    logSelection(list, log);
  },
});
