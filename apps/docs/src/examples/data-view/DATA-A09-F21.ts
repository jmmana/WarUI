import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F21',
  title: 'Shortcut help, RTL mirroring and remapped bindings',
  expected:
    'Pressing ? opens a modal dialog generated from the active key bindings; Escape closes it and returns focus. Remapped bindings appear in the help immediately.',
  controls: [
    choice('help', 'shortcutHelp', 'on', ['on', 'off']),
    choice('dir', 'direction', 'ltr', ['ltr', 'rtl']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['dir', String(values.dir)],
  ],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Cards',
      announcer: 'off',
      shortcutHelp: values.help !== 'off',
      keyBindings: { selectAll: 'Ctrl+Shift+A' },
    };
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
    button('Open shortcut help', () => {
      element.openShortcutHelp();
      log('help opened');
    });
  },
});
