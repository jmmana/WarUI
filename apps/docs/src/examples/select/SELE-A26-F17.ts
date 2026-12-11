import { selectDecorate } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F17',
  'Render plugins and option decorators',
  'Decorators stack in order.',
  {
    attributes: [['label', 'Render plugins and option decorators']],
    options: ['One', 'Two', 'Three'],
    state: () => selectDecorate('Ana', [(l) => `${l} (new)`, (l) => `* ${l}`]),
  },
);
