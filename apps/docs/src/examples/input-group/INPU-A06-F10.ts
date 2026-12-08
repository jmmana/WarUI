import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F10',
  'Undo and history',
  'Undo and redo walk through earlier values.',
  {
    attributes: [
      ['label', 'Draft'],
      ['history', true],
    ],
    setup: ({ g, log, button }) => {
      button('undo()', () => {
        g.undo();
        log(g.value);
      });
      button('redo()', () => {
        g.redo();
        log(g.value);
      });
    },
    code: "button('undo()', () => { g.undo(); log(g.value); });\nbutton('redo()', () => { g.redo(); log(g.value); });",
  },
);
