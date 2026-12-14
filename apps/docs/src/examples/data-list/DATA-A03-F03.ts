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
  id: 'DATA-A03-F03',
  title: 'Shift range selection with anchor',
  expected:
    'Shift click selects the inclusive range from the anchor; Ctrl and Shift together add the range.',
  controls: [check('range', 'Range selection', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(100, 'Article');
    list.selectionMode = 'multiple';
    list.rangeSelection = !!values.range;
    logSelection(list, log);
    button('Reverse order', () => {
      list.items = [...(list.items as unknown[])].reverse();
    });
    list.addEventListener('selectionChange', () =>
      log(`anchor ${String(list.getSelectionAnchor())}`),
    );
  },
});
