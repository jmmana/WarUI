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
  id: 'DATA-A03-F06',
  title: 'Keyboard selection model',
  expected:
    'Arrows move focus only, Space toggles, Shift with arrows extends, Ctrl or Cmd with A selects all, Escape clears and typing jumps.',
  controls: [
    check('follow', 'Selection follows focus', false),
    check('all', 'Keyboard select all', true),
    check('type', 'Typeahead', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(60, 'Country');
    list.selectionMode = 'multiple';
    list.selectionFollowsFocus = !!values.follow;
    list.keyboardSelectAll = !!values.all;
    list.typeahead = !!values.type;
    logSelection(list, log);
    list.addEventListener('focusChange', (event) =>
      log(`focus ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    button('Focus item 30', () => list.focusItem(30));
  },
});
