import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectRoundTrip } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F16',
  'Custom serialize and parse',
  'The selection round-trips through a comma string; lossless is reported.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Round trip',
        (f) => {
          return multiSelectRoundTrip(
            f.value as string[],
            (v) => v.join(','),
            (s) => s.split(','),
          );
        },
      ],
    ],
  },
);
