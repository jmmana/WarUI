import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F14',
  title: 'Rubber-band lasso selection',
  expected:
    'Drag from empty space to draw a rectangle; items it reaches are selected on release, Escape restores the earlier selection, and a short press clears it. Touch keeps scrolling. Without a pointer, Space selects the focused item and Shift+Space selects the range up to it.',
  controls: [
    choice('lassoSelection', 'Lasso', 'on', ['on', 'off']),
    choice('lassoIntersectMode', 'Hit rule', 'touch', ['touch', 'contain']),
    choice('lassoThreshold', 'Drag threshold', '4', ['0', '4', '10']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      isItemSelectable: (_, key) => Number(key) % 7 !== 6,
    };
    element.lassoSelection = values.lassoSelection === 'on';
    element.lassoIntersectMode = values.lassoIntersectMode as
      'touch' | 'contain';
    element.lassoThreshold = Number(values.lassoThreshold);
    element.onLassoStart = () => log('Dragging');
    element.onLassoEnd = ({ keys, cancelled }) =>
      log(`${cancelled ? 'Cancelled' : 'Selected'}: ${keys.length}`);
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
  },
});
