import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F10',
  'Clearable and Required Cells',
  'Clearing writes null unless the column is required.',
  {
    attributes: [['label', 'Clearable and Required Cells']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a', { required: true });
        c.activate('enter');
        c.clear();
        return `commit: ${String(c.commit('enter'))}, error: ${String(c.error)}`;
      })(),
  },
);
