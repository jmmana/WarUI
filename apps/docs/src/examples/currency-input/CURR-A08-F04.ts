import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F04',
  'Density modes',
  'Compact or comfortable density.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    controls: [
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'compact',
        options: ['compact', 'comfortable'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ density: String(v['density']) as never }),
    readout: ([f]) => String(f!.density),
    check: { expect: 'compact' },
  },
);
