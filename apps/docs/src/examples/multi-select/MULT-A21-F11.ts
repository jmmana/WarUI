import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F11',
  'Angular ng-template content projection',
  'Slots and templates project custom option and empty content.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.noResultsText = 'Nothing here';
    },
    actions: [
      [
        'Filter nothing',
        (f) => {
          f.setSearchQuery('zzz', { immediate: true, openOnQuery: true });
        },
      ],
    ],
  },
);
