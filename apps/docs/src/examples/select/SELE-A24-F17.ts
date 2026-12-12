import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F17',
  'Edit Transactions for Undo/Redo',
  'Each commit is recorded for undo and redo.',
  {
    attributes: [['label', 'Edit Transactions for Undo/Redo']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a');
        c.activate('enter');
        void c.pick('b');
        c.undoLast();
        return `after undo: ${String(c.value)}`;
      })(),
  },
);
