import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F21',
  'Zoom, Reflow and Text Spacing Resilience',
  'The list wraps text and stays inside the viewport at 400% zoom.',
  [],
  {
    setup: (f) => {
      f.truncate = false;
      f.options = countries;
    },
  },
);
