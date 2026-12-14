import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F23',
  'Lifecycle events: ready, options-loaded, destroy',
  'war-ready fires after the first render; whenReady resolves at the same point.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'whenReady',
        async (f) => {
          await f.whenReady();
          return { ready: true, options: (f.options as string[]).length };
        },
      ],
    ],
  },
);
