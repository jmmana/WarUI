import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale lengthens and accents built-in text to test the layout.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['pseudo-locale', true],
        ['required', true],
        ['clearable', true],
        ['value', '5'],
      ],
    ],

    check: {
      run: async ([f]) => {
        f!.clear();
        await f!.updateComplete;
        return f!.validationText;
      },
      expect: '[',
    },
  },
);
