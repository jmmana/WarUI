import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F07',
  'Custom validators',
  'Host functions check the amount and return a message.',
  {
    fields: [[['locale', 'en-US']]],
    props: () => ({
      validators: [
        (v: number | null) =>
          v !== null && v > 100 ? 'Keep it under the budget of 100' : null,
      ],
    }),
    readout: state,
    check: { type: '150', expect: 'Keep it under the budget of 100' },
  },
);
