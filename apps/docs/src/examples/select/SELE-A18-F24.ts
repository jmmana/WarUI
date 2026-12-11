import { selectLocaleChain } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F24',
  'Translation fallback chain and missing-key reporting',
  'fr-CA falls back to fr then the default; gaps are reported.',
  {
    attributes: [
      ['label', 'Translation fallback chain and missing-key reporting'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () => `chain: ${selectLocaleChain('fr-CA').join(' > ')}`,
  },
);
