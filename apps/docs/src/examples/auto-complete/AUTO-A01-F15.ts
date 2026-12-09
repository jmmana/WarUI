import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F15',
  'Read-only and disabled value states',
  'A read-only field shows its value and ignores typing; the buttons toggle disabled and read-only.',
  [
    ['value', 'Japan'],
    ['readonly', true],
  ],
  {
    actions: [
      [
        'Disable',
        (f) => {
          f.disabled = true;
        },
      ],
      [
        'Enable',
        (f) => {
          f.disabled = false;
          f.readonly = false;
        },
      ],
      [
        'Read-only',
        (f) => {
          f.readonly = true;
        },
      ],
    ],
  },
);
