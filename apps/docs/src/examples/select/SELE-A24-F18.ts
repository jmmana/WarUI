import { SelectColumnFilter } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F18',
  'Column Filter Multi-Select',
  'A multi-select column filter keeps the chosen values.',
  {
    attributes: [['label', 'Column Filter Multi-Select']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const f = new SelectColumnFilter();
        f.toggle('a');
        return JSON.stringify(f.toModel('status'));
      })(),
  },
);
