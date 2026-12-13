import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F16',
  title: 'Interactive card content: navigation vs. action mode',
  expected:
    'In navigation mode inner controls have tabindex -1. Enter or F2 enters action mode and focuses the first control; Tab cycles inside the card and Escape returns to it.',
  controls: [
    choice('action', 'defaultItemAction', 'enter-action-mode', [
      'enter-action-mode',
      'open-link',
      'none',
    ]),
    choice('keys', 'actionModeKeys', 'enter+f2', ['enter+f2', 'f2']),
  ],
  attributes: () => [
    ['layout', 'list'],
    ['item-interactive', true],
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    element.a11y = {
      label: 'Products',
      announcer: 'off',
      defaultItemAction: values.action as 'none',
      actionModeKeys: values.keys as 'f2',
    };
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
    }));
    element.addEventListener('war-action-mode-change', (event) => {
      const { key, mode } = (event as CustomEvent).detail as {
        key: unknown;
        mode: string;
      };
      log(`card ${String(key)}: ${mode} mode`);
    });
  },
});
