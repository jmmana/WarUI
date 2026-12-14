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
  id: 'DATA-A03-F19',
  title: 'Swipe actions on touch devices',
  expected:
    'Dragging past the threshold reveals actions; a full swipe triggers the primary action.',
  controls: [
    {
      name: 'threshold',
      label: 'Threshold (px)',
      type: 'number',
      default: 72,
      min: 40,
      max: 120,
    },
    check('full', 'Full swipe action', false),
    check('mouse', 'Enable mouse drag', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(15, 'Mail');
    list.swipeThreshold = Number(values.threshold);
    list.fullSwipeAction = !!values.full;
    list.swipeMouse = !!values.mouse;
    list.leadingSwipeActions = [{ id: 'read', label: 'Mark read' }];
    list.trailingSwipeActions = [
      { id: 'archive', label: 'Archive' },
      { id: 'delete', label: 'Delete' },
    ];
    list.addEventListener('swipeAction', (event) =>
      log(`swipe ${(event as CustomEvent<{ action: string }>).detail.action}`),
    );
  },
});
