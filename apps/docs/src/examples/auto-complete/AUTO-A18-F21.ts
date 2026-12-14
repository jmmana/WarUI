import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F21',
  'Native digit normalization in queries',
  'normalizeDigits reads Arabic-Indic and Persian digits as 0-9.',
  [['normalizeDigits', true]],
  {
    setup: (f) => {
      f.options = ['Room 101', 'Room 202', 'Room 303'];
    },
  },
);
