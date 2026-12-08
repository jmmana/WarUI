import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F12',
  'Highlight and jump to match',
  'Find mode keeps every option, marks matches and jumps between them.',
  {
    attributes: [
      ['label', 'Find'],
      ['searchable', true],
      ['find-mode', true],
    ],
    setup: ({ s, button }) => {
      button('Find "a"', () => s.search('a'));
      button('nextMatch()', () => s.nextMatch());
    },
    code: "button('Find \"a\"', () => s.search('a'));\nbutton('nextMatch()', () => s.nextMatch());",
  },
);
