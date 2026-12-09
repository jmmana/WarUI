import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F04',
  'Range selection',
  'Shift-click or Shift+arrows select a range from the anchor.',
  {
    attributes: [
      ['label', 'Shift-click a second option'],
      ['multiple', true],
      ['indicator', 'checkbox'],
    ],
    setup: ({ s, button }) => {
      button('Select Banana, then focus (use Shift+Down)', () => {
        s.select('banana');
        s.focus();
      });
    },
    code: "button('Select Banana, then focus (use Shift+Down)', () => { s.select('banana'); s.focus(); });",
  },
);
