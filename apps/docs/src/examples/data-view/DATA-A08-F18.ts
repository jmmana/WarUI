import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F18',
  title: 'Move or copy items between views',
  expected:
    'Dragging between the views sharing a drag group moves the item, or copies it while Ctrl or Alt is held. The source emits item-remove, the target item-receive with one transferId.',
  controls: [
    choice('effect', 'Default effect', 'move', ['move', 'copy']),
    choice('duplicates', 'Allow duplicates', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      dragGroup: 'music',
      dropEffect: values.effect as 'move',
      allowDuplicates: values.duplicates === 'on',
      viewName: 'Library',
    };
    for (const name of ['war-item-remove', 'war-item-receive'])
      element.addEventListener(name, (event) =>
        log(`${name} ${String((event as CustomEvent).detail.transferId)}`),
      );
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Song ${id + 1}`,
    }));
    button('Move first song with the keyboard shortcut (M)', () =>
      log('Focus a song and press M'),
    );
  },
});
