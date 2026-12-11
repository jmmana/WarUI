import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F13',
  'Fuzzy Threshold and Typo Tolerance',
  'match="fuzzy" with a threshold and a distance: "brazl" still finds Brazil.',
  [
    ['match', 'fuzzy'],
    ['fuzzy-threshold', 30],
    ['fuzzy-max-distance', 2],
  ],
);
