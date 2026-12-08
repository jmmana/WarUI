import { currencyDemo, state, enter } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F05',
  'Form association and serialisation',
  'Name, submit and reset work in a form; reset returns to the default.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['name', 'total'],
        ['default-value', '5'],
        ['value', '5'],
      ],
    ],
    form: true,
    readout: state,
    check: {
      run: async ([f]) => {
        await enter(f!, '9');
        f!.reset();
      },
      expect: 'value=5',
    },
  },
);
