import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F18',
  'Match Highlight Styling',
  'Matched text is wrapped in a match part styled by --war-ac-match-* tokens.',
  [['highlight', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.style.setProperty('--war-ac-match-weight', '800');
    },
  },
);
