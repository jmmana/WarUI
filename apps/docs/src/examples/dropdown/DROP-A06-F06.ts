import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F06',
  'Debounced requests',
  'Type quickly: one request after the pause, repeats come from the cache.',
  {
    attributes: [
      ['searchable', true],
      ['debounce', '400'],
      ['min-chars', '2'],
    ],
    setup: ({ drop, log }) => {
      drop.items = undefined;
      let calls = 0;
      drop.loadItems = (query) => {
        log(`request ${++calls} for "${query}"`);
        return Promise.resolve([{ id: query, label: `Result for ${query}` }]);
      };
    },
    code: 'drop.items = undefined;\nlet calls = 0;\ndrop.loadItems = (query) => { log(`request ${++calls} for "${query}"`); return Promise.resolve([{ id: query, label: `Result for ${query}` }]); };',
  },
);
