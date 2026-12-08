import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F05',
  'Data as text alternative',
  'The same information is available as text.',
  {
    attributes: [
      ['label', 'Text alternative'],
      ['multiple', true],
      ['value', 'apple,mango'],
      ['text-alternative', 'visible'],
    ],
    setup: ({ s, log, button }) => {
      button('describe()', () => log(s.describe()));
    },
    code: "button('describe()', () => log(s.describe()));",
  },
);
