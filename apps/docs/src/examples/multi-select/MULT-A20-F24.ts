import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F24',
  'Headless state machine core',
  'createMultiSelectMachine drives the same states without any UI.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Run events',
        () => ({
          note: 'See ms-api: send FOCUS, OPEN, SELECT and read getSnapshot()',
        }),
      ],
    ],
  },
);
