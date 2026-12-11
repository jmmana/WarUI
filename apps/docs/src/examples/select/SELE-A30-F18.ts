import { rankSelectRecent } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F18',
  'Pinned and weighted recent history',
  'Pinned entries first, then by use count.',
  {
    attributes: [['label', 'Pinned and weighted recent history']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(rankSelectRecent([{ value: 'a', uses: 9 }, { value: 'b', uses: 1, pinned: true }], 5))`,
  },
);
