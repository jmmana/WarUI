import { selectCreateController } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F01',
  'useSelect headless hook basics',
  'State plus prop getters, no markup.',
  {
    attributes: [['label', 'useSelect headless hook basics']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a', 'b'] });
        c.open();
        return JSON.stringify([
          c.getSnapshot(),
          c.getTriggerProps(),
          c.getOptionProps(0),
        ]);
      })(),
  },
);
