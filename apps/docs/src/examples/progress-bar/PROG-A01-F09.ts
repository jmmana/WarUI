import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F09',
  'Indeterminate to determinate transition',
  'Switching between unknown and known progress uses a short transition and skips motion when reduced motion is requested.',
  [
    { name: 'indeterminate', label: 'Indeterminate', type: 'checkbox', default: true },
    { name: 'value', label: 'Reported value', type: 'number', default: 24, min: 0, max: 100 },
  ],
  [['max', '100'], ['transition', true]],
  {
    attributes: (values) => [['value', String(values.value ?? 24)]],
    props: (values) => ({
      indeterminate: Boolean(values.indeterminate),
      transition: true,
    }),
  },
);
