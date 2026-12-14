import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F27',
  'Shared store across adapters',
  'A machine prop lets several views report to one machine.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Describe',
        () => ({
          note: 'Set machine on each field; connect(view) re-renders them together',
        }),
      ],
    ],
  },
);
