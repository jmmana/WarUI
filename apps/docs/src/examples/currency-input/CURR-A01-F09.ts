import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F09',
  'Custom and crypto currencies',
  'A host defines points or tokens with their own symbol and up to many decimals.',
  {
    fields: [[['locale', 'en-US']]],
    props: () => ({
      currency: 'XBT',
      customCurrencies: { XBT: { symbol: '₿', decimals: 8 } },
      symbolPosition: 'after',
    }),
    readout: state,
    check: { type: '0.00012345', expect: '0.00012345 ₿' },
  },
);
