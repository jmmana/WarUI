import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F04',
  'Percent calculation and rounding',
  'Precision and rounding modes never display 100 before completion or zero after progress starts.',
  [
    { name: 'value', label: 'Value', type: 'number', default: 99.9, min: 0, max: 100 },
    { name: 'percent-precision', label: 'Decimal places', type: 'number', default: 1, min: 0, max: 4 },
    {
      name: 'round-mode',
      label: 'Rounding',
      type: 'select',
      default: 'round',
      options: [
        { value: 'round', label: 'Nearest' },
        { value: 'floor', label: 'Down' },
        { value: 'ceil', label: 'Up' },
      ],
    },
  ],
  [['max', '100']],
  {
    attributes: (values) => [
      ['value', String(values.value ?? 99.9)],
      ['percent-precision', String(values['percent-precision'] ?? 1)],
      ['round-mode', String(values['round-mode'] ?? 'round')],
    ],
  },
);
