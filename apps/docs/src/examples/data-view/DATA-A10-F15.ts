import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { keyTable } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A10-F15',
  title: 'Direction-aware keyboard navigation',
  expected:
    'In RTL, ArrowLeft moves to the next item and ArrowRight to the previous one; Up, Down, Home and End keep their meaning. The key table below follows the direction.',
  controls: [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  attributes: (values) => [
    ['layout', 'grid'],
    ['dir', String(values.dir)],
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    element.a11y = { label: 'Cards', announcer: 'off' };
    element.data = Array.from({ length: 9 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
    for (const [key, action] of Object.entries(
      keyTable(values.dir === 'rtl' ? 'rtl' : 'ltr'),
    ))
      log(`${key}: ${action}`);
    element.addEventListener('war-active-item-change', (event) =>
      log(`focus ${String((event as CustomEvent).detail.key)}`),
    );
  },
});
