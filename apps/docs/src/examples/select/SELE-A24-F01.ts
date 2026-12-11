import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F01',
  'WarSelect as a Basic Grid Cell Editor',
  'A cell editor holds the committed value and a draft until commit.',
  {
    attributes: [['label', 'WarSelect as a Basic Grid Cell Editor']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor<string>('Open');
        c.activate('enter');
        void c.pick('Closed');
        return `value: ${String(c.value)}`;
      })(),
  },
);
