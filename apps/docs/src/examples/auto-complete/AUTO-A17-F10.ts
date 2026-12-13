import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F10',
  'Per-part inline style hooks',
  'styles sets inline style on any part by name.',
  [],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.styles = {
        listbox: { maxHeight: '6rem' },
        option: { padding: '0.75rem' },
      };
    },
  },
);
