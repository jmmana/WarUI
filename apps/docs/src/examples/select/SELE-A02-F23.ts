import {
  selectBulkAll,
  selectBulkToggle,
  selectBulkCount,
  selectBulkHas,
} from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F23',
  'Select-all over large datasets',
  'Select all 80,000 users, exclude three, count stays exact.',
  {
    attributes: [['label', 'Select-all over large datasets']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        let s = selectBulkAll();
        for (const id of ['1', '2', '3']) s = selectBulkToggle(s, id);
        return `${selectBulkCount(s, 80000)} selected, id 2 selected: ${selectBulkHas(s, '2')}`;
      })(),
  },
);
