import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F20',
  'Configurable key bindings map',
  'keyBindings maps Ctrl+n and Ctrl+p to next and previous.',
  [],
  {
    setup: (f) => {
      f.options = countries;
      f.keyBindings = {
        next: ['ArrowDown', 'Ctrl+n'],
        previous: ['ArrowUp', 'Ctrl+p'],
      };
    },
  },
);
