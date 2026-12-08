import { currencyDemo, part } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F10',
  'Soft limits and warnings',
  'Unusually large amounts warn without blocking the value.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['warn-above', '1000'],
      ],
    ],
    readout: ([f]) => `${part(f!, 'description')} valid=${f!.validate()}`,
    check: { type: '5000', expect: 'Above 1000.' },
  },
);
