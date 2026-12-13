import { selectToggleReconciler } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F24',
  'Rapid toggle and animation race safety',
  'Five rapid requests settle on the latest with one event.',
  {
    attributes: [['label', 'Rapid toggle and animation race safety']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const t = selectToggleReconciler();
        for (const o of [true, false, true, false, true]) t.request(o);
        return `open=${t.settle()}, events=${t.events.join(',')}`;
      })(),
  },
);
