import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F23',
  'Cancelable add and remove events',
  'beforeTagRemove vetoes removing Germany.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
      f.beforeTagRemove = (v) => v !== 'Germany';
    },
  },
);
