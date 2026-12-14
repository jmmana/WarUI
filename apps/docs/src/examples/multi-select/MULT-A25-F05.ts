import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msMockSource } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F05',
  'Deterministic Test Mode',
  'Scripted sources resolve in a fixed order and record each call.',
  [],
  {
    actions: [
      [
        'Run',
        (f) =>
          (async () => {
            const m = msMockSource(['a', 'b', 'c'], { delayMs: 0 });
            const a = await m.source({ query: 'a' });
            return { a, calls: m.calls };
          })(),
      ],
    ],
  },
);
