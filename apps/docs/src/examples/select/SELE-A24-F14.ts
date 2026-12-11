import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F14',
  'Virtualized Option List in Cells',
  'Large lists in a cell use the virtual list.',
  {
    attributes: [['label', 'Virtualized Option List in Cells']],
    options: ['One', 'Two', 'Three'],
    state: () => `'set virtual on the select inside the cell'`,
  },
);
