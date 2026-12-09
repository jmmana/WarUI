import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F02',
  'Keyboard reordering',
  'moveUp and moveDown, or Alt+arrows, move an option and announce it.',
  {
    attributes: [
      ['label', 'Keyboard order'],
      ['reorderable', true],
      ['value', 'cherry'],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      button('moveUp()', () => s.moveUp());
      button('moveDown()', () => s.moveDown());
      button('Focus (Alt+arrows)', () => s.focus());
    },
    code: "s.addEventListener('war-announce', (event) => log((event as CustomEvent<{ message: string }>).detail.message));\nbutton('moveUp()', () => s.moveUp());\nbutton('moveDown()', () => s.moveDown());\nbutton('Focus (Alt+arrows)', () => s.focus());",
  },
);
