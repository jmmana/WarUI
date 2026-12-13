import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectResolveLabels } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F14',
  'Resolving Labels Asynchronously',
  'Key-only values get labels resolved without altering the value.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Resolve labels',
        (f) => {
          return multiSelectResolveLabels(
            f.value as string[],
            async (k) => new Map(k.map((x) => [x, x.toUpperCase()])),
          );
        },
      ],
    ],
  },
);
