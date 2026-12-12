import { selectCreateController, selectUseSelector } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F20',
  'Context hooks for deep custom parts',
  'A selector subscription fires only when its slice changes.',
  {
    attributes: [['label', 'Context hooks for deep custom parts']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a', 'b'] });
        let n = 0;
        selectUseSelector(
          c,
          (s) => s.isOpen,
          () => (n += 1),
        );
        c.highlightIndex(1);
        c.open();
        return `isOpen slice notified ${n} time`;
      })(),
  },
);
