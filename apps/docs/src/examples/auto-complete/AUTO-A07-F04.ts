import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F04',
  'Keyboard navigation between chips',
  'ArrowLeft at the start of the input walks the chips; Delete removes the focused one.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan', 'Canada'];
    },
  },
);
