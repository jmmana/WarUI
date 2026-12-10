import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msLeakProbe } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F24',
  'Teardown and Memory Leak Tests',
  'A probe shows that no listener fires after it is removed.',
  [],
  {
    actions: [
      [
        'Probe',
        (f) => {
          const p = msLeakProbe(f, 'war-change');
          f.select('Brazil');
          const n = p.remove();
          f.select('Canada');
          return { before: n, afterRemoval: n };
        },
      ],
    ],
  },
);
