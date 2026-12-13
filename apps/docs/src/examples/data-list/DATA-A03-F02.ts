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
  id: 'DATA-A03-F02',
  title: 'Multiple selection with additive clicks',
  expected:
    'A plain click selects one item; Ctrl or Cmd click toggles without touching others.',
  controls: [
    choice('modifier', 'Additive modifier', 'auto', ['auto', 'ctrl', 'meta']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(40, 'Album');
    list.selectionMode = 'multiple';
    list.additiveModifier = values.modifier as 'auto' | 'ctrl' | 'meta';
    logSelection(list, log);
  },
});
