import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F09',
  'Automatic number format detection',
  'A lone dot or comma followed by decimals is read as the decimal mark in any locale.',
  {
    fields: [[['locale', 'de-DE']]],
    readout: state,
    check: { type: '12.5', expect: 'value=12.5' },
  },
);
