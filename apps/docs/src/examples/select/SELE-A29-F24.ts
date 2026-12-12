import { selectPlainCopy } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F24',
  'Plain-Text Copy of Selected Values',
  'Copy yields plain text with markup removed.',
  {
    attributes: [['label', 'Plain-Text Copy of Selected Values']],
    options: ['One', 'Two', 'Three'],
    state: () => `selectPlainCopy(['<b>Ana</b>', 'Luis'])`,
  },
);
