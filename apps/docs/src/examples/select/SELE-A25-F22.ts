import { selectCreateRegistry } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F22',
  'Multi-instance and micro-frontend isolation',
  'Two bundles define the same tag without clashing.',
  {
    attributes: [['label', 'Multi-instance and micro-frontend isolation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const a = selectCreateRegistry('mfe-a');
        const b = selectCreateRegistry('mfe-b');
        return JSON.stringify([
          a.define('select'),
          a.define('select'),
          b.define('select'),
          a.nextId(),
          b.nextId(),
        ]);
      })(),
  },
);
