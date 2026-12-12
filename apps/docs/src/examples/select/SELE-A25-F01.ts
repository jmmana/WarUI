import { selectCreateCore } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F01',
  'Headless framework-agnostic core',
  'A plain store with subscribe and getSnapshot, no DOM.',
  {
    attributes: [['label', 'Headless framework-agnostic core']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateCore({ options: ['a', 'b'], getValue: (o) => o });
        let n = 0;
        c.subscribe(() => (n += 1));
        c.select(1);
        return `value ${c.getSnapshot().value}, ${n} notification`;
      })(),
  },
);
