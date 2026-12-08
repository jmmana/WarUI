import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F06',
  'Result counts and no-match message',
  'A live result count and a custom no-match message.',
  {
    attributes: [
      ['label', 'Counts'],
      ['searchable', true],
      ['show-count', true],
      ['no-results', 'No fruit like that'],
    ],
    setup: ({ s, button }) => {
      button('Query "zz"', () => s.search('zz'));
      button('Query "a"', () => s.search('a'));
    },
    code: "button('Query \"zz\"', () => s.search('zz'));\nbutton('Query \"a\"', () => s.search('a'));",
  },
);
