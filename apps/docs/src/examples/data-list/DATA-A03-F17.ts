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
  id: 'DATA-A03-F17',
  title: 'Long-press and touch selection mode',
  expected:
    'Holding an item enters touch selection where taps toggle; deselecting the last item exits.',
  controls: [
    {
      name: 'delay',
      label: 'Long press delay (ms)',
      type: 'number',
      default: 500,
      min: 300,
      max: 1000,
    },
    check('enter', 'Long press enters selection', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(40, 'Photo');
    list.selectionMode = 'multiple';
    list.longPressDelay = Number(values.delay);
    list.longPressEntersSelection = !!values.enter;
    list.addEventListener('itemLongPress', (event) =>
      log(`long press ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    list.addEventListener('touchSelectionModeChange', (event) =>
      log(
        `touch selection ${(event as CustomEvent<{ active: boolean }>).detail.active}`,
      ),
    );
    button('Done', () => list.exitTouchSelection());
  },
});
