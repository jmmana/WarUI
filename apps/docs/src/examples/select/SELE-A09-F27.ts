import { selectVirtualRows } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F27',
  'Template performance with virtualized lists',
  'Only visible rows render, with stable keys, out of 20,000.',
  {
    attributes: [['label', 'Template performance with virtualized lists']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const r = selectVirtualRows({
          count: 20000,
          rowHeight: 40,
          scrollTop: 4000,
          viewport: 400,
        });
        return `${r.length} rows rendered, first ${r[0]?.key}`;
      })(),
  },
);
