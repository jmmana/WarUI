import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F06',
  'Collision-Aware Flip',
  'flip opens the list upward when there is no room below; war-placement-change is logged.',
  [
    ['flip', true],
    ['list-placement', 'bottom-start'],
  ],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
