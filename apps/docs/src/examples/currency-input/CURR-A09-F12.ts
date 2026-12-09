import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F12',
  'Calendar-independent formats and regional rules',
  'Regional rules decide grouping, symbol position and decimals.',
  {
    fields: [
      [
        ['locale', 'en-IN'],
        ['currency', 'INR'],
        ['value', '1234567'],
        ['label', 'India'],
      ],
      [
        ['locale', 'de-CH'],
        ['currency', 'CHF'],
        ['value', '1234567'],
        ['label', 'Switzerland'],
      ],
      [
        ['locale', 'ja-JP'],
        ['currency', 'JPY'],
        ['value', '1234567'],
        ['label', 'Japan'],
      ],
    ],
    readout: (fields) => fields.map((f) => f.display(f.value)).join(' | '),
    check: { expect: '₹12,34,567.00' },
  },
);
