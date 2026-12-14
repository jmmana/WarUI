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
  id: 'DATA-A03-F13',
  title: 'Select all across the full dataset',
  expected:
    'After the page select all a banner offers the whole dataset; deselecting records exceptions.',
  controls: [
    choice('scope', 'Scope', 'dataset', ['page', 'loaded', 'dataset']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(50, 'User');
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.showSelectAllCheckbox = true;
    list.selectAllScope = values.scope as 'page' | 'loaded' | 'dataset';
    list.selectionModel = 'exclude';
    list.totalCount = 48000;
    logSelection(list, log);
    button('Show descriptor', () =>
      log(JSON.stringify(list.getSelectionDescriptor())),
    );
  },
});
