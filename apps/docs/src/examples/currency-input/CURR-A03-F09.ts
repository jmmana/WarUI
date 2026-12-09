import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F09',
  'Validation timing and messages',
  'With live-update the message appears while typing; without it, when you leave the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['max', '100'],
        ['clamp', 'false'],
        ['live-update', true],
      ],
    ],
    readout: state,
    controls: [
      {
        name: 'live',
        label: 'Validate while typing',
        type: 'boolean',
        default: true,
      },
    ],
    props: (values) => ({
      liveUpdate: Boolean(values.live),
      messages: { rangeOverflow: 'At most one hundred dollars.' },
    }),
    check: { type: '500', expect: 'At most one hundred dollars.' },
  },
);
