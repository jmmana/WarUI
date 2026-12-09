import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F10',
  'Standard money serialisation',
  'Amounts read and write as a code-and-decimal string or as JSON.',
  {
    fields: [[['locale', 'en-US']]],
    buttons: [['Load EUR 12.50', ([f]) => f!.fromMoneyString('EUR 12.50')]],
    readout: ([f]) => `${f!.toMoneyString()} ${JSON.stringify(f)}`,
    check: {
      run: async ([f]) => {
        f!.fromMoneyString('EUR 12.50');
        await f!.updateComplete;
        return `${f!.toMoneyString()} ${JSON.stringify(f!.toJSON())}`;
      },
      expect: 'EUR 12.50 {"amount":"12.50","currency":"EUR"}',
    },
  },
);
