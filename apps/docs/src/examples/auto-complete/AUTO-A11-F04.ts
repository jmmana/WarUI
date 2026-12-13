import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F04',
  'Keyboard Interaction Model',
  'Arrows, Alt+Arrow, Enter, Escape, Home/End and Tab follow the ARIA combobox pattern.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
