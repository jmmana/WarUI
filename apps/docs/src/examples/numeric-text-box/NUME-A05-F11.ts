import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F11',
  'Analytics-free usage hooks',
  'Counters stay in memory and are never sent.',
  {
    fields: [
      [
        ['label', 'Counted field'],
        ['interaction', true],
        ['show-spinners', true],
        ['value', '1'],
      ],
    ],
    actions: [['resetStats()', (f) => f[0]!.resetStats()]],
    readout: (f) => JSON.stringify(f[0]!.getStats?.()),
  },
);
