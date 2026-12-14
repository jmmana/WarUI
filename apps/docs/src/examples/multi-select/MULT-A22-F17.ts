import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F17',
  'Deterministic listener and observer cleanup',
  'resources lists what the field holds and destroy releases it.',
  [['debug-log', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      ['Resources', (f) => f.resources()],
      [
        'Destroy',
        (f) => {
          f.destroy();
          return f.resources();
        },
      ],
    ],
  },
);
