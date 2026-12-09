import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F09',
  'Disabled vs Readonly Submission Semantics',
  'A disabled field is not submitted; a read-only one is.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
    actions: [
      [
        'Disable',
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
    ],
  },
);
