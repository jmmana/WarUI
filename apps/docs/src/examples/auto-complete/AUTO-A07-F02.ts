import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F02',
  'Removing a chip via its close button',
  'Every chip has a remove button; war-tag-remove is logged.',
  [['multiple', true]],
  {
    actions: [['Read', (f) => ({ selection: f.selection })]],
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
