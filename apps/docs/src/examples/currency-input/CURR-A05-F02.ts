import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F02',
  'Sizes and variants',
  'Three sizes of the same field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['size', 'sm'],
        ['label', 'Small'],
        ['value', '5'],
      ],
      [
        ['locale', 'en-US'],
        ['size', 'md'],
        ['label', 'Medium'],
        ['value', '5'],
      ],
      [
        ['locale', 'en-US'],
        ['size', 'lg'],
        ['label', 'Large'],
        ['value', '5'],
      ],
    ],

    check: {
      run: (fields) => fields.map((f) => f.size).join(),
      expect: 'sm,md,lg',
    },
  },
);
