import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F02',
  'XSS-safe match highlighting',
  'Match highlighting wraps matches in a mark element without turning labels into HTML.',
  [['highlight', true]],
  {
    options: [
      '<img src=x onerror=alert(1)>',
      '<b>Bold</b> label',
      'Normal text',
    ],
  },
);
