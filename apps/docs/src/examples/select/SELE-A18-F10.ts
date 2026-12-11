import { graphemeSafeRange } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F10',
  'Grapheme-safe match highlighting',
  'Highlight ranges never split a grapheme cluster.',
  {
    attributes: [['label', 'Grapheme-safe match highlighting']],
    options: ['One', 'Two', 'Three'],
    state: () => `range: ${JSON.stringify(graphemeSafeRange('éclair', 'e'))}`,
  },
);
