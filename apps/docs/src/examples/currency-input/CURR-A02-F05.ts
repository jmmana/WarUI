import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F05',
  'Allowed characters and paste cleaning',
  'Pasted text with symbols, spaces and letters is cleaned into an amount.',
  {
    fields: [[['locale', 'en-US']]],
    readout: state,
    check: { type: 'USD 1 234.50', expect: 'value=1234.5' },
  },
);
