import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F12',
  'onStateChange event stream with change types',
  'Each change reports its type and only the changed slices.',
  {
    attributes: [['label', 'onStateChange event stream with change types']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const log: unknown[] = [];
        const c = selectCreateController({
          items: ['a'],
          onStateChange: (x) => log.push(x),
        });
        c.open();
        c.selectItem(0);
        return JSON.stringify(log);
      })(),
  },
);
