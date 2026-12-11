import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F20',
  'Keep invalid entries as error tokens',
  'invalid-behavior keep flags bad entries as tokens; clearInvalid removes them.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  ['invalid-behavior', 'keep'],
  {
    actions: [
      [
        'Clear invalid',
        (f) => {
          f.clearInvalid();
          return f.getTokens();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.validateEntry = (t) => t.length > 2;
    },
  },
);
