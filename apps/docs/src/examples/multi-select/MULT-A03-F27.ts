import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F27',
  'Drag-and-drop tag reordering',
  'With reorderable a chip can be dragged onto another to change the order; moveValue does it from code.',
  [['reorderable', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
    actions: [['moveValue(0, 2)', (f) => f.moveValue(0, 2)]],
  },
);
