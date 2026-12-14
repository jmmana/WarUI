import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F13',
  title: 'Drop position indicators',
  expected:
    'The top band shows a before line, the bottom band an after line, and the middle of a folder highlights it for an inside drop. The drop matches the indicator.',
  controls: [
    choice('style', 'Indicator style', 'line', [
      'line',
      'placeholder',
      'ghost-gap',
    ]),
    choice('threshold', 'dropZoneThreshold %', '25', ['15', '25', '40']),
    choice('inside', 'Allow inside drop', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      dropIndicator: values.style as 'line',
      dropZoneThreshold: Number(values.threshold),
      dropPositions: (item) =>
        item.folder && values.inside !== 'off'
          ? ['before', 'after', 'inside']
          : ['before', 'after'],
    };
    element.addEventListener('war-drag-over', (event) => {
      const { targetItem, position } = (event as CustomEvent).detail;
      log(`over ${String(targetItem?.name)} ${position}`);
    });
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: id % 3 === 0 ? `Folder ${id + 1}` : `File ${id + 1}`,
      folder: id % 3 === 0,
    }));
  },
});
