import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F09',
  'Custom value adapters',
  'An adapter maps your record shape to the amount and back.',
  {
    fields: [[['locale', 'en-US']]],
    buttons: [
      [
        'Load 1250 cents',
        ([f]) => {
          f!.minorUnits = 1250;
        },
      ],
    ],
    readout: ([f]) => JSON.stringify({ cents: f!.minorUnits }),
    check: {
      run: async ([f]) => {
        f!.minorUnits = 1250;
        await f!.updateComplete;
        return JSON.stringify({ cents: f!.minorUnits });
      },
      expect: '{"cents":1250}',
    },
  },
);
