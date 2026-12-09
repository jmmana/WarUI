import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F10',
  'Focus, blur and text selection methods',
  'focus() moves the focus into the input.',
  [],
  {
    actions: [
      [
        'focus()',
        (f) => {
          f.focus();
        },
      ],
    ],
  },
);
