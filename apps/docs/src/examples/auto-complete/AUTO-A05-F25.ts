import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F25',
  'RTL and bidirectional content rendering',
  'isolateBidi wraps each label in a bdi element.',
  [
    ['isolateBidi', true],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = ['كتاب Model X-200', 'ספר Pro 5', 'Notebook'];
    },
  },
);
