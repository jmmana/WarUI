import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A09-F10',
  'Locale-aware sorting and labels',
  'Compact labels by locale, sorted by their value.',
  {
    fields: [
      [
        ['label', 'Followers'],
        ['abbreviate', true],
        ['locale', 'en-US'],
        ['value', '12500'],
      ],
    ],
    readout: (f) =>
      `sortValues: ${f[0]!
        .sortValues?.([1500000, 900, 12500])
        .map((n: number) => f[0]!.display(n))
        .join(' < ')}`,
  },
);
