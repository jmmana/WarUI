import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F05',
  'Cancel Semantics and Value Restore',
  'Cancel drops the draft and restores the original value.',
  {
    attributes: [['label', 'Cancel Semantics and Value Restore']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a');
        c.activate('enter');
        c.draft = 'b';
        c.cancel();
        return `value: ${String(c.value)}`;
      })(),
  },
);
