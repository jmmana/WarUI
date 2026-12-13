import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F25',
  'Keyboard help generated from active bindings',
  'getKeyMap returns the effective bindings.',
  [],
  {
    actions: [['getKeyMap', (f) => f.getKeyMap()]],
    setup: (f) => {
      f.options = countries;
      f.keyBindings = { next: ['ArrowDown', 'Ctrl+n'] };
    },
  },
);
