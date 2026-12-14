import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F26',
  'React Strict Mode and concurrent rendering robustness',
  'Mounting twice is safe: destroy is idempotent and later calls are ignored.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Destroy twice',
        (f) => {
          f.destroy();
          f.destroy();
          return { destroyed: f.isDestroyed };
        },
      ],
    ],
  },
);
