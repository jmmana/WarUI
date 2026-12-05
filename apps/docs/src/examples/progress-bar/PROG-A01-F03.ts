import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F03',
  'Custom minimum and maximum',
  'A custom range maps its real values to the track and accessible text.',
  [
    { name: 'value', label: 'Downloaded megabytes', type: 'number', default: 64, min: 20, max: 80 },
    { name: 'max', label: 'Total megabytes', type: 'number', default: 160, min: 100, max: 200 },
  ],
  [['min', '20'], ['max', '160']],
  {
    attributes: (values) => [
      ['value', String(values.value ?? 64)],
      ['max', String(values.max ?? 160)],
    ],
    props: () => ({
      valueFormat: (value: number, locale: string) =>
        `${new Intl.NumberFormat(locale).format(value)} MB`,
    }),
  },
);
