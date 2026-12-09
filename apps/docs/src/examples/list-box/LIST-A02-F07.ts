import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F07',
  'Select all and clear',
  'selectAll, clear and invert change the selection as named.',
  {
    attributes: [
      ['label', 'Bulk'],
      ['multiple', true],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      button('selectAll()', () => s.selectAll());
      button('clear()', () => s.clear());
      button('invert()', () => s.invert());
    },
    code: "button('selectAll()', () => s.selectAll());\nbutton('clear()', () => s.clear());\nbutton('invert()', () => s.invert());",
  },
);
