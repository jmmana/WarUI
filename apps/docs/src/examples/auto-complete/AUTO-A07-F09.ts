import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F09',
  'Fixed tag overflow summarized as +N',
  'max-visible-tags 2 collapses the rest into +N.',
  [
    ['multiple', true],
    ['max-visible-tags', '2'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan', 'Canada', 'Brazil'];
    },
  },
);
