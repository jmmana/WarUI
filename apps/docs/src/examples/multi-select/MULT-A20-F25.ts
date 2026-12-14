import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F25',
  'Transition inspector and dev logging',
  'inspect streams every transition of a machine.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Describe',
        () => ({
          note: 'machine.inspect(cb) receives { from, event, to, at }',
        }),
      ],
    ],
  },
);
