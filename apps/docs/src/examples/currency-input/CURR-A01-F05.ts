import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F05',
  'Money object',
  'Amount and currency are read and written together as one object.',
  {
    fields: [[['locale', 'en-US']]],
    buttons: [
      [
        'Load 99.50 CHF',
        ([f]) => {
          f!.money = { amount: '99.50', currency: 'CHF' };
        },
      ],
    ],
    readout: ([f]) => JSON.stringify(f!.money),
    check: {
      run: async ([f]) => {
        f!.money = { amount: '99.50', currency: 'CHF' };
        await f!.updateComplete;
        return JSON.stringify(f!.money);
      },
      expect: '{"amount":"99.50","currency":"CHF"}',
    },
  },
);
