import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F24',
  'Programmatic keyboard-equivalent methods',
  'The keyboard equivalents are methods: show(), hide() and clear().',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      [
        'hide()',
        (f) => {
          f.hide();
        },
      ],
      [
        'clear()',
        (f) => {
          f.clear();
        },
      ],
    ],
  },
);
