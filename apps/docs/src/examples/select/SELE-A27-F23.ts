import { selectInventorySummary } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F23',
  'Published coverage and test inventory',
  'Features mapped to tests, gaps listed.',
  {
    attributes: [['label', 'Published coverage and test inventory']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectInventorySummary([
          { feature: 'search', tests: ['war-select-search.test.ts'] },
          { feature: 'portal', tests: [] },
        ]),
      ),
  },
);
