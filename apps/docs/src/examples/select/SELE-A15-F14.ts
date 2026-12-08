import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F14',
  'Dirty and touched',
  'State flags update as you interact.',
  {
    attributes: [['default-value', 'apple']],
    state: (e) => `dirty: ${String(e.dirty)}, touched: ${String(e.touched)}`,
  },
);
