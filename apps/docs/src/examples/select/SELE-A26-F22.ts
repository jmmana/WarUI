import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F22',
  'Framework-agnostic core controller',
  'subscribe and getSnapshot with no framework.',
  {
    attributes: [['label', 'Framework-agnostic core controller']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a'] });
        let n = 0;
        const off = c.subscribe(() => (n += 1));
        c.open();
        off();
        c.close();
        return `notified ${n} time before unsubscribe`;
      })(),
  },
);
