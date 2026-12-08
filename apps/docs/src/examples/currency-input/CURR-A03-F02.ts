import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F02',
  'Clamp or reject',
  'Out of range entries are clamped, rejected or only flagged.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['min', '10'],
        ['max', '500'],
      ],
    ],
    controls: [
      {
        name: 'policy',
        label: 'Out of range',
        type: 'select',
        default: 'clamp',
        options: ['clamp', 'reject', 'flag'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ outOfRange: String(v['policy']) as never }),
    readout: state,
    check: { type: '900', expect: 'value=500' },
  },
);
