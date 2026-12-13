import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F07',
  'Cross-Axis Shift to Stay in View',
  'shift slides the list sideways to stay inside the boundary.',
  [
    ['shift', true],
    ['list-width', 'min'],
  ],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
