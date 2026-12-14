import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F01',
  title: 'Externalized UI strings with a default locale pack',
  expected:
    'Strings come from a catalog of named keys. With showMessageKeys on, announcements show the key; getMessageKeys() lists the full catalog.',
  controls: [choice('keys', 'showMessageKeys', 'off', ['off', 'on'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.a11y = {
      label: 'Catalog',
      showMessageKeys: values.keys === 'on',
      announcer: (message) => log(message),
    };
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    button('List message keys', () => log(element.getMessageKeys().join(', ')));
    button('Clear sorting', () => element.setSort([], 'user'));
  },
});
