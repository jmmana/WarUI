import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F10',
  'Locale switching at run time',
  'Switching the locale reformats the amount and keeps the value.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'EUR'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'German',
        ([f]) => {
          f!.locale = 'de-DE';
        },
      ],
    ],
    readout: state,
    check: {
      run: async ([f]) => {
        f!.locale = 'de-DE';
        await f!.updateComplete;
        return `value=${f!.value} shown=${f!.display(f!.value)}`;
      },
      expect: 'value=1234.5 shown=1.234,50',
    },
  },
);
