import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msEventOrder } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F22',
  'Event Contract and Ordering Tests',
  'The event order of a change is recorded and compared with the contract.',
  [],
  {
    actions: [
      [
        'Record',
        (f) => {
          const rec = msEventOrder(f, ['war-change', 'war-limit']);
          f.select('Brazil');
          f.select('Brazil');
          rec.stop();
          return rec.order;
        },
      ],
    ],
  },
);
