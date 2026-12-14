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
  id: 'DATA-A03-F12',
  title: 'Select all on the current page',
  expected:
    'The header checkbox is unchecked, indeterminate or checked for the selectable items on the current page.',
  controls: [
    { name: 'pageSize', label: 'Page size', type: 'number', default: 25 },
    { name: 'page', label: 'Page (0-based)', type: 'number', default: 0 },
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(200, 'Comment');
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.showSelectAllCheckbox = true;
    list.pageSize = Number(values.pageSize);
    list.page = Number(values.page);
    logSelection(list, log);
  },
});
