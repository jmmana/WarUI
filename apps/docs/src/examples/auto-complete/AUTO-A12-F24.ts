import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F24',
  'Positioning Events and Placement-Aware Styling',
  'war-position-update and war-placement-change fire; data-placement, data-flipped and data-shifted style the list.',
  [],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
