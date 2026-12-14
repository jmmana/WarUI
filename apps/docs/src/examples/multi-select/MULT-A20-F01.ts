import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F01',
  'Instance handle and API discovery',
  'api lists the version, readiness and public methods.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'api',
        (f) => ({
          version: f.api.version,
          ready: f.api.isReady(),
          methods: f.api.methods,
        }),
      ],
    ],
  },
);
