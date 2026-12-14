import { selectCreateCore, selectSignal } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F07',
  'Solid adapter with fine-grained signals',
  'Effects run only when their slice changes.',
  {
    attributes: [['label', 'Solid adapter with fine-grained signals']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateCore({ options: ['a', 'b'], getValue: (o) => o });
        const open = selectSignal(c, (s) => s.open);
        let runs = 0;
        open.effect(() => (runs += 1));
        c.select(0);
        c.setOpen(true);
        c.move(1);
        return `open effect ran ${runs} time`;
      })(),
  },
);
