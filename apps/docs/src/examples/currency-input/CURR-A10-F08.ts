import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F08',
  'Typed API and events',
  'Methods and event details are typed.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    setup: ([f], _, { report }) => {
      f!.addEventListener('war-change', (event) =>
        report(
          `value is ${(event as CustomEvent<{ value: number | null }>).detail.value}`,
        ),
      );
    },
    check: { type: '7', expect: 'value is 7' },
  },
);
