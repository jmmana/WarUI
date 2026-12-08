import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F03',
  'Decimal separator handling',
  'The locale decimal mark is accepted, and the other common one is understood too.',
  {
    fields: [
      [
        ['locale', 'de-DE'],
        ['currency', 'EUR'],
      ],
    ],
    readout: state,
    check: { type: '12.5', expect: 'value=12.5' },
  },
);
