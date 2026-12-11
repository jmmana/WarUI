import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F13',
  'Automatic direction detection per input and per option',
  'dir auto follows the first strong character typed.',
  [['dir', 'auto']],
  {
    setup: (f) => {
      f.options = ['Hello', 'שלום', 'مرحبا'];
    },
  },
);
