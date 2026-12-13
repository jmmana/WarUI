import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F12',
  title: 'Item activation: click, double-click and Enter',
  expected:
    'A double-click fires one activation and leaves the item selected; Enter activates with source keyboard; disabled items never activate.',
  controls: [
    choice('activationTrigger', 'Activation trigger', 'double-click', [
      'click',
      'double-click',
      'enter-only',
    ]),
    choice('itemHref', 'Items as links', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      activationTrigger: values.activationTrigger as
        'click' | 'double-click' | 'enter-only',
      onItemActivate: (activation) =>
        log(`activate ${activation.key} via ${activation.source}`),
      itemHref:
        values.itemHref === 'on' ? (_, key) => `#file-${key}` : undefined,
    };
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `File ${id + 1}`,
    }));
  },
});
