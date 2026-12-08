import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A11-F01',
  'Rendering cost and frame budget',
  'Renders are measured against a budget.',
  [
    ['label', 'Measured'],
    ['perf', true],
    ['render-budget', '16'],
    ['value', '1'],
    ['show-spinners', true],
  ],
);
