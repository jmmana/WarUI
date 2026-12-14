import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F14',
  'Blazor JS interop lifecycle and disposal',
  'destroy aborts pending work so a disposed component leaves nothing behind.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Destroy',
        (f) => {
          f.destroy();
          return { destroyed: f.isDestroyed };
        },
      ],
    ],
  },
);
