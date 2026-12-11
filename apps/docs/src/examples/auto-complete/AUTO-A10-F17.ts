import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F17',
  'Keyboard navigation in virtualised lists',
  'virtual-scroll with 100 000 items: arrows, PageDown and End work on the data model.',
  [
    ['virtual-scroll', true],
    ['item-height', '32'],
    ['list-height', '200'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.options = Array.from({ length: 100000 }, (_, i) => `Item ${i + 1}`);
    },
  },
);
