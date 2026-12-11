import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F19',
  'Locale-Aware Matching',
  'locale="tr": the capital İ folds to i, so "istanbul" finds İstanbul.',
  [['locale', 'tr']],
  { options: ['İstanbul', 'Ankara', 'Izmir'] },
);
