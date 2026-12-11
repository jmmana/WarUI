import { toNativeSelect, fromNativeSelect } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F08',
  'Native Fallback for Multi-Select and Groups',
  'Groups become optgroup and multiple stays an array.',
  {
    attributes: [['label', 'Native Fallback for Multi-Select and Groups']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `values: ${JSON.stringify(
        fromNativeSelect(
          toNativeSelect(
            [
              { label: 'A', value: 'a', group: 'G' },
              { label: 'B', value: 'b', group: 'G' },
            ],
            ['a', 'b'],
            true,
          ),
        ),
      )}`,
  },
);
