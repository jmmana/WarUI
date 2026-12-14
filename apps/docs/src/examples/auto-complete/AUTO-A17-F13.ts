import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F13',
  'CSS ::part support for the web component build',
  'Every part (listbox, option, option-active, group-label, tag) can be styled with ::part from outside.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
