import { graphemeSafeRange } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F05',
  'Unicode-Safe Highlighting and Matching',
  'Matching normalises to NFC and highlighting respects graphemes.',
  {
    attributes: [['label', 'Unicode-Safe Highlighting and Matching']],
    options: ['One', 'Two', 'Three'],
    state: () => `JSON.stringify(graphemeSafeRange('café', 'cafe'))`,
  },
);
