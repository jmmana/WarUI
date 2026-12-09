import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F10',
  'Status styles',
  'Error, warning and valid states have their own styles and messages.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['error', 'Not enough funds'],
        ['value', '10'],
        ['label', 'Error'],
      ],
      [
        ['locale', 'en-US'],
        ['warn-above', '5'],
        ['value', '10'],
        ['label', 'Warning'],
      ],
      [
        ['locale', 'en-US'],
        ['show-valid', true],
        ['value', '10'],
        ['label', 'Valid'],
      ],
    ],

    check: {
      run: (fields) =>
        fields
          .map(
            (f) =>
              f
                .shadowRoot!.querySelector('[part~="description"]')
                ?.textContent?.trim() ?? 'ok',
          )
          .join(' / '),
      expect: 'Not enough funds',
    },
  },
);
