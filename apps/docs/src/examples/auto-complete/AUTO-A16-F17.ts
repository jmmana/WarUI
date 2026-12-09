import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F17',
  'Disabled and Read-only States',
  'Disabled and read-only look different; the buttons switch the state.',
  [['value', 'Canada']],
  {
    actions: [
      [
        'Disabled',
        (f) => {
          f.disabled = true;
          f.readonly = false;
        },
      ],
      [
        'Read-only',
        (f) => {
          f.disabled = false;
          f.readonly = true;
        },
      ],
      [
        'Editable',
        (f) => {
          f.disabled = false;
          f.readonly = false;
        },
      ],
    ],
  },
);
