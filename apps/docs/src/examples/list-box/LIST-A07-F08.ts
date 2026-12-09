import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F08',
  'Tooltips and hover content',
  'Tooltips appear on focus as well as hover and close with Escape.',
  {
    attributes: [
      ['label', 'Hints'],
      ['show-on-focus', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'a', text: 'Alpha', tooltip: 'First release' },
        { value: 'b', text: 'Beta', tooltip: 'Testing release' },
      ];
      button('Focus (Escape closes)', () => s.focus());
    },
    code: "s.items = [{ value: 'a', text: 'Alpha', tooltip: 'First release' }, { value: 'b', text: 'Beta', tooltip: 'Testing release' }];\nbutton('Focus (Escape closes)', () => s.focus());",
  },
);
