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
  id: 'DATA-A03-F15',
  title: 'Click and double-click handlers',
  expected:
    'Click and double-click are reported; a target filter ignores clicks on inline buttons.',
  controls: [
    check('dbl', 'Double click selects', false),
    check('ignore', 'Ignore clicks on buttons', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(30, 'Document');
    list.selectionMode = 'multiple';
    list.doubleClickSelects = !!values.dbl;
    if (values.ignore)
      list.clickTargetFilter = (target) =>
        !(target as HTMLElement).closest('button');
    list.itemTemplate = (item) =>
      html`${(item as { name: string }).name}
        <button type="button">Star</button>`;
    list.addEventListener('itemClick', (event) =>
      log(`click ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    list.addEventListener('itemDoubleClick', (event) =>
      log(`double click ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
  },
});
