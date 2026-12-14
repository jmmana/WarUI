import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F03',
  'Edit Activation Triggers',
  'Only the configured triggers start editing.',
  {
    attributes: [['label', 'Edit Activation Triggers']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a', { triggers: ['f2'] });
        return `click: ${String(c.activate('click'))}, f2: ${String(c.activate('f2'))}`;
      })(),
  },
);
