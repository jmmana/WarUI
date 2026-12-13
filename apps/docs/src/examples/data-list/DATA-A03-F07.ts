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
  id: 'DATA-A03-F07',
  title: 'Disabled items',
  expected:
    'Disabled rooms cannot be selected, select all skips them and arrow keys skip or stop on them.',
  controls: [
    check('focusable', 'Disabled focusable', false),
    check('even', 'Disable even rooms', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(15, 'Room');
    list.selectionMode = 'multiple';
    list.selectAllScope = 'loaded';
    list.disabledFocusable = !!values.focusable;
    list.disabledKeys = values.even ? [2, 4, 6, 8, 10, 12, 14] : [3, 7, 9, 11];
    logSelection(list, log);
    button('Select all', () => list.selectAll());
  },
});
