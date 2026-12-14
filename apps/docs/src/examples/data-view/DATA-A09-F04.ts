import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F04',
  title: 'Linear arrow-key navigation in list mode',
  expected:
    'Down and Up move the active item one at a time and scroll minimally. At the ends nothing happens unless keyboardWrap is on. Disabled items are skipped.',
  controls: [
    choice('wrap', 'keyboardWrap', 'off', ['off', 'on']),
    choice('navigation', 'navigation', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Inbox',
      keyboardWrap: values.wrap === 'on',
      navigation: values.navigation !== 'off',
    };
    element.addEventListener('war-active-item-change', (event) =>
      log(`active ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 50 }, (_, id) => ({
      id,
      name: `Message ${id + 1}`,
      disabled: id % 10 === 5,
    }));
  },
});
