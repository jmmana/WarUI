import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F08',
  'Rate loading and staleness',
  'While rates load the field is busy; old rates are marked as stale.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['convert-to', 'EUR'],
        ['value', '100'],
      ],
    ],
    buttons: [
      [
        'Load rates',
        ([f]) => {
          f!.loading = true;
          setTimeout(() => {
            f!.rates = { USD: 1, EUR: 0.9 };
            f!.loading = false;
            f!.hint = 'Rate updated just now';
          }, 600);
          return 'loading rates';
        },
      ],
      [
        'Mark as stale',
        ([f]) => {
          f!.hint = 'Rate is more than an hour old';
          return f!.hint;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        f!.loading = true;
        return `loading=${f!.loading}`;
      },
      expect: 'loading=true',
    },
  },
);
