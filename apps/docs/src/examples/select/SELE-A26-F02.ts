import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F02',
  'Controlled and uncontrolled state',
  'A controlled slice ignores internal changes.',
  {
    attributes: [['label', 'Controlled and uncontrolled state']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({
          items: ['a', 'b'],
          controlled: { isOpen: true },
        });
        c.close();
        const u = selectCreateController({ items: ['a'] });
        u.open();
        return `controlled isOpen=${c.getSnapshot().isOpen}, uncontrolled isOpen=${u.getSnapshot().isOpen}`;
      })(),
  },
);
