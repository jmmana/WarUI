import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F09',
  title: 'Keyboard selection model with aria-selected',
  expected:
    'Space toggles, Shift+Arrow extends from the anchor, Ctrl+A selects all and Escape clears. Selected rows carry a check marker, and disabled rows expose aria-disabled and cannot be selected.',
  controls: [
    choice('mode', 'selectionMode', 'multiple', ['single', 'multiple']),
    choice('follows', 'selectionFollowsFocus', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = values.mode as 'multiple';
    element.selectionOptions = {
      selectionFollowsFocus: values.follows === 'on',
    };
    element.a11y = { label: 'Files' };
    element.addEventListener('war-selection-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.keys)),
    );
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `File ${id + 1}`,
      disabled: id % 9 === 8,
    }));
  },
});
