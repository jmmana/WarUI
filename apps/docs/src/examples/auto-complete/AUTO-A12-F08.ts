import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F08',
  'Custom Collision Boundary and Padding',
  'collisionBoundary limits the list to a panel, with 12px padding.',
  [['collision-padding', '12']],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
      f.collisionBoundary = f.parentElement ?? undefined;
    },
  },
);
