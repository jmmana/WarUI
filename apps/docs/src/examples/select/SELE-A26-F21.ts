import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F21',
  'Imperative controller via ref',
  'open, toggle, selectItem, highlightIndex and clear.',
  {
    attributes: [['label', 'Imperative controller via ref']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a', 'b'] });
        c.toggle();
        c.highlightIndex(1);
        c.selectItem(1);
        c.clear();
        return JSON.stringify(c.getSnapshot());
      })(),
  },
);
