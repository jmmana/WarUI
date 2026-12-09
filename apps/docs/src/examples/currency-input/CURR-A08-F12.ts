import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F12',
  'Style export and sandboxing',
  'exportTokens returns the current tokens as CSS text to reuse elsewhere.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [['Export CSS', ([f]) => f!.exportTokens('.money').slice(0, 400)]],
    check: { run: ([f]) => f!.exportTokens('.money'), expect: '.money' },
  },
);
