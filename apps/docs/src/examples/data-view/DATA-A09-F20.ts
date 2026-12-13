import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F20',
  title: 'Touch target sizing and pointer alternatives',
  expected:
    'Targets are at least 24px, 44px in comfortable density, with hit areas grown through padding. Moving an item via the API announces its new position.',
  controls: [
    choice('density', 'density', 'compact', [
      'compact',
      'standard',
      'comfortable',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['density', String(values.density)],
  ],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Cards',
      announcer: (message) => log(message),
    };
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
    button('Move first item to position 3', () => element.moveItem?.(0, 2));
  },
});
