import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F16',
  'Multi-select keyboard: toggle and chip navigation',
  'Enter toggles the active option, Backspace removes a chip, ArrowLeft walks the chips.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
    },
  },
);
