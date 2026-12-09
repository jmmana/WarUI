import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F07',
  'Locale-specific separators and grouping',
  'Separators and group sizes are those of the locale.',
  {
    fields: [
      [
        ['locale', 'de-CH'],
        ['currency', 'CHF'],
        ['value', '1234567.8'],
      ],
    ],
    readout: state,
    check: { expect: /1.234.567\.80/ },
  },
);
