import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F22',
  'Read-only and disabled tag states',
  'A read-only field shows its chips without remove buttons; the buttons toggle read-only and disabled.',
  [['readonly', true]],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Disable',
        (f) => {
          f.disabled = true;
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
