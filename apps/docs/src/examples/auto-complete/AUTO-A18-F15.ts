import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F15',
  'Bidirectional text highlighting',
  'isolateBidi wraps each label in bdi so highlighted fragments stay in order.',
  [
    ['highlight', true],
    ['isolateBidi', true],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = ['كتاب Model X-200', 'ספר Pro 5'];
    },
  },
);
