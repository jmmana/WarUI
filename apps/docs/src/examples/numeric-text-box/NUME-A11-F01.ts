import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A11-F01',
  'Rendering cost and frame budget',
  'Renders are measured against a budget.',
  {
    fields: [
      [
        ['label', 'Measured'],
        ['perf', true],
        ['render-budget', '16'],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) => JSON.stringify(f[0]!.getPerf?.()),
  },
);
