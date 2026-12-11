import { selectBundleReport } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F24',
  'Bundle size budgets and modular imports',
  'Size calculator that flags modules over their gzip budget.',
  {
    attributes: [['label', 'Bundle size budgets and modular imports']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectBundleReport(
          [
            { name: 'core', gzip: 9000 },
            { name: 'virtual', gzip: 3000 },
            { name: 'worker', gzip: 1500 },
          ],
          ['core', 'virtual'],
          { core: 10000, virtual: 2000 },
        ),
      ),
  },
);
