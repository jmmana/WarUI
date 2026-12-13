import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F20',
  'Locked (non-removable) tags',
  'Germany is locked: no remove button, survives Backspace and clear-all.',
  [
    ['multiple', true],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
      f.lockedTags = ['Germany'];
    },
  },
);
