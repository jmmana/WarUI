import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F01',
  'Stepper buttons',
  'Buttons step the amount, repeat while held and stop at the limits.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['show-spinners', true],
        ['step', '5'],
        ['max', '20'],
        ['value', '10'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.stepBy(1);
      },
      expect: 'value=15',
    },
  },
);
