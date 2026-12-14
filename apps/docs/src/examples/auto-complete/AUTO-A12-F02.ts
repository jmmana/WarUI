import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F02',
  'Explicit popup placement',
  'popup-placement=top opens the list above the field.',
  [
    ['popup-placement', 'top'],
    ['open-on-focus', true],
  ],
  {},
);
