import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F03',
  title: 'Roving tabindex with a single tab stop',
  expected:
    'Only one item has tabindex 0. Arrow keys move it, Tab leaves the collection and Shift+Tab returns to the last active item. In activedescendant mode the container is the tab stop.',
  controls: [
    choice('focusMode', 'focusMode', 'roving', ['roving', 'activedescendant']),
    choice('initial', 'activeItemId', '', ['', '4', '15']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Results',
      focusMode: values.focusMode as 'roving',
      activeItemId: values.initial ? Number(values.initial) : undefined,
    };
    element.addEventListener('war-active-item-change', (event) =>
      log(`active ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Result ${id + 1}`,
    }));
    button('focusItem(15)', () => element.focusItem(15));
  },
});
