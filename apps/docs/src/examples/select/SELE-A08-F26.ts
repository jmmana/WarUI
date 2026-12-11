import { selectCanCommitToken, selectSplitTokens } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F26',
  'IME, RTL and Unicode-safe entry',
  'Enter during composition never commits a token.',
  {
    attributes: [['label', 'IME, RTL and Unicode-safe entry']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectCanCommitToken({ key: 'Enter', isComposing: true }),
        selectCanCommitToken({ key: 'Enter' }),
        selectSplitTokens('に,ほ', [','], true),
      ]),
  },
);
