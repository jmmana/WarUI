import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F18',
  'Error state with retry',
  'A failed load shows the error text and a Retry button.',
  [],
  {
    setup: (f) => {
      f.debounce = 0;
      f.dataSource = () => Promise.reject(new Error('offline'));
      f.show();
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { open: keyState(f).open };
        },
      ],
    ],
  },
);
