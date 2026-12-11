import { selectNeedsNextPage, selectKeepActive } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F21',
  'Keyboard navigation with async and incremental loading',
  'Next page requested near the end; active option kept.',
  {
    attributes: [
      ['label', 'Keyboard navigation with async and incremental loading'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectNeedsNextPage(8, 10),
        selectKeepActive(['a', 'b'], 1, ['x', 'a', 'b', 'c']),
      ]),
  },
);
