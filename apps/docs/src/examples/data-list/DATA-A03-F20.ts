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
  id: 'DATA-A03-F20',
  title: 'Selection with virtualization',
  expected:
    'Ranges select across rows that are not rendered and bulk operations stay fast.',
  controls: [
    { name: 'count', label: 'Item count', type: 'number', default: 100000 },
    check('virtual', 'Virtualized', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(Number(values.count), 'Row');
    list.selectionMode = 'multiple';
    list.virtualize = !!values.virtual;
    list.viewportCount = 25;
    list.addEventListener('selectionChange', (event) =>
      log(
        `${list.selectedCount} selected (${(event as CustomEvent<{ reason: string }>).detail.reason})`,
      ),
    );
    button('Select all', () => {
      const t = performance.now();
      list.selectAll();
      log(`select all in ${Math.round(performance.now() - t)}ms`);
    });
    button('Select 10 to 5000', () => list.selectRange(10, 5000));
    button('Scroll to 2000', () => list.scrollToKey(2000));
  },
});
