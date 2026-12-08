import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F06',
  'Currency names and plural forms',
  'The full currency name follows the plural rules of the language.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-display', 'name'],
        ['value', '1'],
      ],
    ],
    buttons: [
      [
        'German name',
        ([f]) => {
          f!.locale = 'de-DE';
        },
      ],
    ],
    readout: state,
    check: { expect: /1\.00\sUS dollars/ },
  },
);
