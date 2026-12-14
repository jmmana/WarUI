import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F09',
  'Set and read the search query',
  'setSearchQuery filters the list; immediate skips the debounce and openOnQuery opens it.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Set "Fruit 1"',
        (f) => {
          f.setSearchQuery('Fruit 1', { immediate: true, openOnQuery: true });
          return { query: f.getSearchQuery() };
        },
      ],
    ],
  },
);
