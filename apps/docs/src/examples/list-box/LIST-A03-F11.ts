import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F11',
  'Search history and suggestions',
  'Past searches are offered again.',
  {
    attributes: [
      ['label', 'History'],
      ['searchable', true],
      ['search-history', true],
      ['history-limit', '3'],
    ],
    setup: ({ s, button }) => {
      button('Search "ban", then "che"', () => {
        s.search('ban');
        setTimeout(() => s.search('che'), 700);
      });
    },
    code: "button('Search \"ban\", then \"che\"', () => { s.search('ban'); setTimeout(() => s.search('che'), 700); });",
  },
);
