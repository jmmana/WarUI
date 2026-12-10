import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msWaitFor, msMockSource } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F07',
  'Async Options Harness Utilities',
  'Wait helpers settle async options before asserting.',
  [],
  {
    actions: [
      [
        'Wait',
        (f) =>
          (async () => {
            let ready = false;
            setTimeout(() => (ready = true), 30);
            return { settled: await msWaitFor(() => ready, 500) };
          })(),
      ],
    ],
  },
);
