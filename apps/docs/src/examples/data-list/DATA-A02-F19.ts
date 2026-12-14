import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F19',
  title: 'Layout-aware keyboard navigation',
  expected:
    'Arrow keys move by row and column in grids, Home and End jump, wrapping is optional and Enter activates.',
  controls: [check('wrap', 'Wrap navigation', false)],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(12);
    list.layout = 'grid';
    list.gridOptions = { columns: 4 };
    list.wrapNavigation = !!values.wrap;
    list.addEventListener('itemActivate', (event) =>
      log(`activated ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    button('Focus item 7', () => list.focusItem(7));
  },
});
