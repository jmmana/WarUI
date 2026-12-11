import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F24',
  'Programmatic selection API',
  'addValue, removeValue, toggleValue, setValues and getSelectedItems from buttons.',
  [['multiple', true]],
  {
    actions: [
      ['Add Japan', (f) => f.addValue('Japan')],
      ['Remove Japan', (f) => f.removeValue('Japan')],
      ['Toggle Brazil', (f) => f.toggleValue('Brazil')],
      [
        'Set two',
        (f) => {
          f.setValues(['Mexico', 'Austria']);
          return f.selection;
        },
      ],
      ['Items', (f) => f.getSelectedItems()],
    ],
    setup: (f) => {
      f.options = countries;
      f.selection = [];
    },
  },
);
