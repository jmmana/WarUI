import { selectLabelNode } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F08',
  'Trusted Types Compatibility',
  'Labels are inserted as text nodes, so no TrustedHTML is needed.',
  {
    attributes: [['label', 'Trusted Types Compatibility']],
    options: ['One', 'Two', 'Three'],
    state: () => `selectLabelNode('<b>x</b>').textContent ?? ''`,
  },
);
