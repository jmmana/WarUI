import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F28',
  'Lifecycle: destroy and post-destroy calls',
  'destroy aborts pending work; later setValue calls are ignored.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Destroy',
        (f) => {
          f.destroy({ flush: true });
          return { destroyed: f.isDestroyed };
        },
      ],
      [
        'Set after destroy',
        (f) => {
          f.setValue(['Fruit 1']);
          return { value: f.value };
        },
      ],
    ],
  },
);
