import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F03',
  'Numbering systems',
  'Digits can use another numbering system while the value stays a plain number.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['numbering-system', 'arab'],
        ['value', '12'],
      ],
    ],
    readout: state,
    check: { expect: 'value=12 shown=١٢' },
  },
);
