import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F23',
  'Undo/Redo History',
  'undo() and redo() walk the selection history; Ctrl+Z in the field does the same.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [
      ['select Mexico', (f) => f.select('Mexico')],
      ['undo()', (f) => f.undo()],
      ['redo()', (f) => f.redo()],
    ],
  },
);
