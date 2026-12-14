import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F15',
  title: 'Focus management after data changes',
  expected:
    'Deleting the active item moves focus by focusRestoreStrategy and fires war-focus-restored. Filtering to empty focuses the empty state. Focus is never lost to the body.',
  controls: [
    choice('strategy', 'focusRestoreStrategy', 'nearest', [
      'next',
      'previous',
      'nearest',
      'first',
      'none',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Tasks',
      announcer: 'off',
      focusRestoreStrategy: values.strategy as 'nearest',
    };
    let rows = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Task ${id + 1}`,
    }));
    element.data = rows;
    element.addEventListener('war-focus-restored', (event) => {
      const { key, reason } = (event as CustomEvent).detail as {
        key: unknown;
        reason: string;
      };
      log(`focus restored to ${String(key)} (${reason})`);
    });
    button('Delete active item', () => {
      const active = element.getActiveItem?.() as { id: number } | undefined;
      rows = rows.filter((row) => row.id !== active?.id);
      element.data = rows;
    });
    button('Filter to empty', () => {
      element.data = [];
    });
  },
});
