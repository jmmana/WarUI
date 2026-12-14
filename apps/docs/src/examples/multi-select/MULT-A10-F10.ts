import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F10',
  'Page merge and de-duplication',
  'Items that appear in two pages are kept once.',
  [],
  {
    actions: [
      ['Merge', (f) => msMergePages(['a', 'b'], ['b', 'c', 'a', 'd'])],
      [
        'Merge by key',
        (f) =>
          msMergePages(
            [{ id: 1 }, { id: 2 }],
            [{ id: 2 }, { id: 3 }],
            (o) => o.id,
          ),
      ],
    ],
  },
);
