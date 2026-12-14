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
  id: 'DATA-A03-F11',
  title: 'Selection persistence across data changes',
  expected:
    'Sorting and filtering keep the selection; reloading prunes removed keys by policy and reports data-removed.',
  controls: [
    choice('prune', 'Prune missing keys', 'onRefresh', [
      'never',
      'onRefresh',
      'immediate',
    ]),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    const all = rowsOf(80, 'Order');
    list.itemKey = 'id';
    list.items = all;
    list.selectionMode = 'multiple';
    list.pruneMissingKeys = values.prune as 'never' | 'onRefresh' | 'immediate';
    list.selectedKeys = [5, 25, 60];
    logSelection(list, log);
    button('Filter to 30 or less', () => {
      list.items = all.filter((o) => o.id <= 30);
      log(`hidden selected ${list.getHiddenSelectedCount()}`);
    });
    button('Reload without order 25', () => {
      list.items = all.filter((o) => o.id !== 25);
      list.refresh();
    });
  },
});
