import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F11',
  'State-Aware Option Class and Style Callbacks',
  'getOptionClass returns a class from the item and its active/selected/disabled state.',
  [['value', 'Japan']],
  {
    setup: (f) => {
      f.options = countries;
      f.getOptionClass = (o, s) =>
        s.selected ? 'is-picked' : String(o).length > 6 ? 'is-long' : '';
    },
  },
);
