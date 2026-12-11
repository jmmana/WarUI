import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F09',
  'Fit Popup Height to Available Space',
  'fit-to-available-space caps the list height to the room left.',
  [
    ['fit-to-available-space', true],
    ['min-popup-height', '80'],
  ],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
