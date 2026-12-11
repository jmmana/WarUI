import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F13',
  'Invalid State Styling Hooks',
  'data-invalid mirrors the validity at all times; data-user-invalid appears only after interaction.',
  [['required', true]],
  {
    setup: (f) => {},
    actions: [
      [
        'Read hooks',
        async (f) => {
          return {
            invalid: f.hasAttribute('data-invalid'),
            userInvalid: f.hasAttribute('data-user-invalid'),
          };
        },
      ],
      [
        'Touch',
        async (f) => {
          f.markAsTouched();
          await f.updateComplete;
          return { userInvalid: f.hasAttribute('data-user-invalid') };
        },
      ],
    ],
  },
);
