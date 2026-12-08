import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F04',
  'Exact decimal arithmetic',
  'Amounts are added and split in whole minor units, so 0.1 plus 0.2 is exactly 0.30.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '0.1'],
      ],
    ],
    buttons: [['Add 0.2', ([f]) => f!.addAmount('0.2')]],
    readout: ([f]) => f!.getDecimal() ?? '',
    check: {
      run: async ([f]) => {
        f!.addAmount('0.2');
        await f!.updateComplete;
        return `${f!.getDecimal()} exact; float ${0.1 + 0.2}`;
      },
      expect: '0.30 exact; float 0.30000000000000004',
    },
  },
);
