import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F22',
  'Localized navigation and selection announcements',
  'spokenMessages replaces the screen reader texts for loading, results and selection.',
  [['locale', 'es']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
