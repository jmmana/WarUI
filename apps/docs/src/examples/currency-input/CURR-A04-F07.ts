import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F07',
  'Copy and format variants',
  'Copy the amount as shown, as a plain decimal or with its currency code.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Copy as shown',
        async ([f]) => {
          const t = f!.display(f!.value);
          await navigator.clipboard?.writeText(t).catch(() => {});
          return `copied ${t}`;
        },
      ],
      [
        'Copy decimal',
        async ([f]) => {
          const t = f!.getDecimal() ?? '';
          await navigator.clipboard?.writeText(t).catch(() => {});
          return `copied ${t}`;
        },
      ],
      [
        'Copy with code',
        async ([f]) => {
          const t = f!.toMoneyString();
          await navigator.clipboard?.writeText(t).catch(() => {});
          return `copied ${t}`;
        },
      ],
    ],
    check: { run: ([f]) => f!.toMoneyString(), expect: 'USD 1234.50' },
  },
);
