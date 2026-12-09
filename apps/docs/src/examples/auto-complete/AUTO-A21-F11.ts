import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F11',
  'Clear method and clear event',
  'clear() empties value and text and emits the change and input events.',
  [['value', 'Japan']],
  {
    actions: [
      [
        'clear()',
        (f) => {
          f.clear();
        },
      ],
    ],
  },
);
