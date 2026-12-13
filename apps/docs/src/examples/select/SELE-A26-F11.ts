import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F11',
  'State reducer for intercepting transitions',
  'Keep the panel open after a selection.',
  {
    attributes: [['label', 'State reducer for intercepting transitions']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({
          items: ['a', 'b'],
          stateReducer: (s, p) => ({
            ...s,
            ...p.changes,
            isOpen: p.type === 'select' ? true : (p.changes.isOpen ?? s.isOpen),
          }),
        });
        c.open();
        c.selectItem(0);
        return `selected ${c.getSnapshot().selectedItem}, open ${c.getSnapshot().isOpen}`;
      })(),
  },
);
