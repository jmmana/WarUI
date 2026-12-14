import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F24',
  'Alternate popup types: grid and dialog',
  'aria-popup="grid" sets role=grid and aria-haspopup=grid; options become rows of one gridcell.',
  [['aria-popup', 'grid']],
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
