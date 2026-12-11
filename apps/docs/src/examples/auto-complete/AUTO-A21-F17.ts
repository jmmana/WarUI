import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F17',
  'Results middleware',
  'Post-fetch middleware hides Japan and sorts Z to A.',
  [],
  {
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.resultsMiddleware = [
        (items) => items.filter((o) => o.label !== 'Japan'),
        (items) => [...items].sort((a, b) => b.label.localeCompare(a.label)),
      ];
    },
  },
);
