import { selectCellChips } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F11',
  'Multi-Value Cell Editor',
  'Chips with a +N overflow indicator.',
  {
    attributes: [['label', 'Multi-Value Cell Editor']],
    options: ['One', 'Two', 'Three'],
    state: () => `JSON.stringify(selectCellChips(['a', 'b', 'c', 'd'], 2))`,
  },
);
