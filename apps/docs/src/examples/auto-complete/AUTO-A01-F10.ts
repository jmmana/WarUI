import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F10',
  'Escape key clearing policy',
  'With escape-behavior="revert" the first Escape closes the list and a second one restores the committed text.',
  [
    ['value', 'Germany'],
    ['escape-behavior', 'revert'],
  ],
);
