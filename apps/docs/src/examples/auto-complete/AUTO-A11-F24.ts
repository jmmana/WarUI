import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F24',
  'Alternate popup types: grid and dialog',
  'popup-type="grid" sets role=grid and aria-haspopup=grid; options become rows of one gridcell.',
  [['popup-type', 'grid']],
  {
    setup: (f) => {
      f.options = ['LIS Lisbon', 'MAD Madrid', 'CDG Paris', 'FCO Rome'];
    },
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
