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
  id: 'DATA-A03-F05',
  title: 'Toggle selection mode',
  expected:
    'In toggle behaviour every click flips one item; touch input can force toggling.',
  controls: [
    choice('behavior', 'Selection behavior', 'toggle', ['replace', 'toggle']),
    check('touch', 'Auto toggle on touch', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(20, 'Grocery');
    list.selectionMode = 'multiple';
    list.selectionBehavior = values.behavior as 'replace' | 'toggle';
    list.autoToggleOnTouch = !!values.touch;
    logSelection(list, log);
  },
});
