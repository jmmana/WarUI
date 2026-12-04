import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F03',
  title: 'Custom minimum and maximum',
  expectedBehavior:
    'Change the limits for a download at 72.5 MB. The visual scale changes while the label reports its actual value and range.',
  attributes: [
    ['min', '20'],
    ['max', '120'],
    ['value', '72.5'],
  ],
  controls: [
    { name: 'min', label: 'Minimum MB', type: 'number', default: 20 },
    { name: 'max', label: 'Maximum MB', type: 'number', default: 120 },
  ],
  api: [
    {
      kind: 'Properties',
      name: 'min, max',
      type: 'number',
      description: 'Bounds of the value scale. Reversed bounds are ordered.',
    },
    {
      kind: 'Property',
      name: 'valueFormat',
      description: 'Display a percent, real value or custom function result.',
    },
  ],
  setup(bar, _target, values) {
    bar.min = Number(values.min ?? 20);
    bar.max = Number(values.max ?? 120);
    bar.valueFormat = (value, min, max) =>
      `${value} MB (range ${min}–${max} MB)`;
  },
  code: 'bar.valueFormat = (value, min, max) => `${value} MB (${min}–${max} MB)`;',
});
