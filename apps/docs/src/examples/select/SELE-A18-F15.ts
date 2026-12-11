import { isolateSelectBidi } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F15',
  'Bidirectional text isolation in options',
  'User strings are wrapped in a bidi isolate.',
  {
    attributes: [['label', 'Bidirectional text isolation in options']],
    options: ['One', 'Two', 'Three'],
    state: () => `isolated: ${JSON.stringify(isolateSelectBidi('abc'))}`,
  },
);
