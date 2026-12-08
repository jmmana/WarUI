import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F01',
  'Currency code',
  'The ISO code decides the symbol, decimals and grouping; changing it updates the display.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    controls: [
      {
        name: 'currency',
        label: 'Currency',
        type: 'select',
        default: 'EUR',
        options: ['EUR', 'USD', 'JPY', 'GBP'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ currency: String(v['currency']) as never }),
    readout: state,
    check: { expect: 'shown=€1,234.50' },
  },
);
