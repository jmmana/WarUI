import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F11',
  'Imperative API',
  'Methods set, step, clear and validate the amount.',
  {
    fields: [[['locale', 'en-US']]],
    buttons: [
      ['Set 10', ([f]) => f!.setValue(10)],
      ['Step', ([f]) => f!.stepBy(1)],
      ['Clear', ([f]) => f!.clear()],
    ],
    readout: state,
    check: {
      run: async ([f]) => {
        f!.setValue(10);
        f!.stepBy(1);
        return `value=${f!.value} valid=${f!.validate()}`;
      },
      expect: 'value=11 valid=true',
    },
  },
);
