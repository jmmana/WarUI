import { choice } from '../../lib/element-example.js';
import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F04',
  title: 'Percent calculation and rounding',
  expectedBehavior:
    'Adjust precision and rounding. A nonzero amount below the maximum always displays between 0% and 100%.',
  attributes: [['value', '99.9']],
  controls: [
    {
      name: 'value',
      label: 'Input percent',
      type: 'number',
      default: 99.9,
      min: 0,
      max: 100,
    },
    {
      name: 'precision',
      label: 'Decimal places',
      type: 'number',
      default: 0,
      min: 0,
      max: 6,
    },
    choice('round', 'Rounding', 'nearest', ['nearest', 'floor', 'ceil']),
  ],
  api: [
    {
      kind: 'Properties',
      name: 'percentPrecision, roundMode',
      description:
        'Set decimal places and rounding without misreporting completion.',
    },
  ],
  setup(bar, _target, values) {
    bar.value = Number(values.value ?? 99.9);
    bar.percentPrecision = Number(values.precision ?? 0);
    bar.roundMode =
      values.round === 'ceil' || values.round === 'floor'
        ? values.round
        : 'nearest';
  },
  code: 'bar.value = 99.9;\nbar.percentPrecision = 1;\nbar.roundMode = "ceil";',
});
