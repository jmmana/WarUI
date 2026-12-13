import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F21',
  'RTL Placement Mirroring',
  'In a right-to-left context bottom-start mirrors to the end edge.',
  [['dir', 'rtl']],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
