import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F08',
  'Undo and redo of list changes',
  'List changes can be undone and redone.',
  {
    attributes: [
      ['label', 'History'],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      button('Remove Banana', () => s.removeItem('banana'));
      button('Move Apple down', () => s.moveDown('apple'));
      button('undo()', () => s.undo());
      button('redo()', () => s.redo());
    },
    code: "button('Remove Banana', () => s.removeItem('banana'));\nbutton('Move Apple down', () => s.moveDown('apple'));\nbutton('undo()', () => s.undo());\nbutton('redo()', () => s.redo());",
  },
);
