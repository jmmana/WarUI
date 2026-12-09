import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F03',
  'Layered Escape behaviour',
  'Escape closes an open list first; with escape-behavior="revert" a second Escape restores the committed text.',
  [
    ['value', 'Germany'],
    ['escape-behavior', 'revert'],
  ],
);
