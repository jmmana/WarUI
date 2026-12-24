import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F11',
  title: 'Keyboard selection model: focus vs selection',
  expected:
    'Arrows move focus, Space toggles, Shift+Arrow extends, Ctrl+Arrow moves without selecting, Ctrl+A selects all and Escape clears.',
  controls: [
    choice('selectionFollowsFocus', 'Selection follows focus', 'off', [
      'on',
      'off',
    ]),
    choice('wrapNavigation', 'Wrap navigation', 'off', ['on', 'off']),
    choice('layout', 'Layout', 'list', ['list', 'grid']),
  ],
  attributes: (values) => [['layout', String(values.layout)]],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      selectionFollowsFocus: values.selectionFollowsFocus === 'on',
      wrapNavigation: values.wrapNavigation === 'on',
      onFocusChange: (key) => log(`Focused: ${String(key)}`),
    };
    element.data = Array.from({ length: 50 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
  },
});
