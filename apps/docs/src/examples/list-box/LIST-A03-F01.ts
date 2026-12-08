import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F01',
  'Built-in search box',
  'A search box filters the list while typing.',
  {
    attributes: [
      ['label', 'Search'],
      ['searchable', true],
      ['placeholder', 'Type a fruit'],
    ],
    setup: ({ s, button }) => {
      button('search("an")', () => s.search('an'));
    },
    code: "button('search(\"an\")', () => s.search('an'));",
  },
);
