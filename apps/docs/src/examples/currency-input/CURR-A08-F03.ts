import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F03',
  'High-contrast theme',
  'A high-contrast theme with strong borders.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['theme', 'high-contrast'],
        ['value', '5'],
      ],
    ],
    readout: ([f]) => f!.effectiveTheme,
    check: { expect: 'high-contrast' },
  },
);
