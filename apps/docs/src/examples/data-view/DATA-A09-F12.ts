import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F12',
  title: 'Selection change announcements',
  expected:
    'In bulk-only mode Ctrl+A, Escape and range selections are announced with the total count; single toggles stay silent. All mode announces every change.',
  controls: [
    choice('verbosity', 'selectionAnnounceVerbosity', 'bulk-only', [
      'bulk-only',
      'all',
      'off',
    ]),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {};
    element.a11y = {
      label: 'Files',
      selectionAnnounceVerbosity: values.verbosity as 'all',
      announcer: (message) => log(message),
    };
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `File ${id + 1}`,
    }));
    button('Select all', () =>
      element.selectKeys(Array.from({ length: 40 }, (_, i) => i)),
    );
    button('Clear selection', () =>
      element.deselectKeys(Array.from({ length: 40 }, (_, i) => i)),
    );
  },
});
