import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F12',
  'Rounding modes',
  'Extra decimals are rounded by the chosen mode and the field says it adjusted the value.',
  {
    fields: [[['locale', 'en-US']]],
    controls: [
      {
        name: 'mode',
        label: 'Rounding',
        type: 'select',
        default: 'floor',
        options: ['floor', 'round', 'ceil', 'trunc'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ roundingMode: String(v['mode']) as never }),
    readout: state,
    check: { type: '2.678', expect: 'value=2.67' },
  },
);
