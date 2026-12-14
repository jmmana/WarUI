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
  id: 'DATA-A03-F16',
  title: 'Item activation versus selection',
  expected:
    'Activation mode decides whether click, double-click or Enter opens an item; itemHref makes Ctrl or Cmd click open a link.',
  controls: [
    choice('mode', 'Selection mode', 'multiple', [
      'none',
      'single',
      'multiple',
    ]),
    choice('activation', 'Activation mode', 'double-click', [
      'none',
      'single-click',
      'double-click',
    ]),
    check('href', 'Item links', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(20, 'Message');
    list.selectionMode = values.mode as 'none' | 'single' | 'multiple';
    list.activationMode = values.activation as
      'none' | 'single-click' | 'double-click';
    if (values.href)
      list.itemHref = (item) => `#message-${(item as { id: number }).id}`;
    list.addEventListener('itemActivate', (event) =>
      log(
        `open ${(event as CustomEvent<{ key: number; trigger: string }>).detail.key} by ${(event as CustomEvent<{ trigger: string }>).detail.trigger}`,
      ),
    );
    logSelection(list, log);
  },
});
