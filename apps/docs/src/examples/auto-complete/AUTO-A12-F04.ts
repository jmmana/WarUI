import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F04',
  'Maximum height and internal scrolling',
  'list-max-height limits the list to 120 px; longer lists scroll inside.',
  [
    ['list-max-height', 120],
    ['open-on-focus', true],
  ],
  {},
);
