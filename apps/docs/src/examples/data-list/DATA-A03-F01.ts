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
  id: 'DATA-A03-F01',
  title: 'Single selection mode',
  expected:
    'Clicking highlights one item; clicking another moves it; allowDeselect clears on repeat click; selection can follow focus.',
  controls: [
    check('deselect', 'Allow deselect', false),
    check('follow', 'Selection follows focus', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(25, 'Ticket');
    list.selectionMode = 'single';
    list.allowDeselect = !!values.deselect;
    list.selectionFollowsFocus = !!values.follow;
    logSelection(list, log);
    button('Preselect ticket 3', () => {
      list.selectedKeys = [3];
    });
  },
});
