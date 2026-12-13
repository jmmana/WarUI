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
  id: 'DATA-A03-F08',
  title: 'Non-selectable but interactive items',
  expected:
    'Headers have no checkbox, are skipped by select all and still fire itemActivate.',
  controls: [
    check('headers', 'Make headers selectable', false),
    check('placeholder', 'Checkbox placeholder', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(12, 'File');
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.checkboxPlaceholder = !!values.placeholder;
    list.selectAllScope = 'loaded';
    list.isItemSelectable = (item) =>
      !!values.headers || (item as { id: number }).id % 4 !== 1;
    list.activationMode = 'single-click';
    list.addEventListener('itemActivate', (event) =>
      log(`activate ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    logSelection(list, log);
    button('Select all', () => list.selectAll());
  },
});
