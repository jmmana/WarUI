import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F05',
  'High-contrast theme',
  'theme high-contrast uses thick borders, no soft shadows and a strong active-row outline.',
  [['theme', 'high-contrast']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
