import { selectSeededIds } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F11',
  'Deterministic ID generation',
  'Seeded counters give identical ids every run.',
  {
    attributes: [['label', 'Deterministic ID generation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const a = selectSeededIds(0);
        const b = selectSeededIds(0);
        return JSON.stringify([a(), a(), b()]);
      })(),
  },
);
