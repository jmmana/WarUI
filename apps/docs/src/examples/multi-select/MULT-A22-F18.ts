import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F18',
  'Mount/unmount memory leak harness',
  'Mounts and removes fields repeatedly; a garbage collector run is needed to read the result.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Cycle 50',
        (f) => {
          const host = f.parentElement ?? document.body;
          for (let i = 0; i < 50; i++)
            f.mountInto(host, { items: ['a'] }).destroy();
          return {
            cycles: 50,
            leftInHost: host.querySelectorAll('war-multi-select').length,
          };
        },
      ],
    ],
  },
);
