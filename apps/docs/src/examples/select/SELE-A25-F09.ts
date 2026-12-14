import { selectCreateIds } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F09',
  'Stable SSR-safe ID generation',
  'Deterministic ids; a supplied id wins.',
  {
    attributes: [['label', 'Stable SSR-safe ID generation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const ids = selectCreateIds();
        return JSON.stringify([
          ids().trigger,
          ids().listbox,
          ids('mine').option(2),
        ]);
      })(),
  },
);
