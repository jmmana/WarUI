import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F14',
  'Relevance Ranking',
  'Matches are ordered by relevance; sortComparer swaps in your own order (here: shortest first).',
  [],
  {
    setup: (field) => {
      field.sortComparer = (a, b) =>
        a.option.label.length - b.option.label.length;
    },
  },
);
