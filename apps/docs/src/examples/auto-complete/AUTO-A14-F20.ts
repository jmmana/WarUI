import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F20',
  'Duplicate suppression across pages',
  'dedupeKey drops items that an earlier page already returned.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      let page = 0;
      f.dedupeKey = (item) => item;
      f.dataSource = () =>
        Promise.resolve({
          items: ['Alpha', 'Beta', 'Gamma', `Item ${++page}`],
          nextCursor: page < 3 ? page : null,
        });
    },
  },
);
