import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F01',
  'Determinate value',
  'The filled track follows a live value and reports values clamped to its range.',
  [
    { name: 'value', label: 'Value', type: 'number', default: 70, min: 0, max: 120 },
  ],
  [['min', '0'], ['max', '100']],
  {
    attributes: (values) => [['value', String(values.value ?? 70)]],
  },
);
