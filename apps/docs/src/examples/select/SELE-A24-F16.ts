import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F16',
  'Server-Side Commit with Optimistic Update and Rollback',
  'A rejected save restores the previous value.',
  {
    attributes: [
      ['label', 'Server-Side Commit with Optimistic Update and Rollback'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'save returning a rejected promise restores the previous value and sets error'`,
  },
);
