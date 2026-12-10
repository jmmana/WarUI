import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F18',
  'Undo bulk change',
  'undo() restores the selection that came before the last change.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [
      ['invert()', (f) => f.invert()],
      ['undo()', (f) => f.undo()],
    ],
  },
);
