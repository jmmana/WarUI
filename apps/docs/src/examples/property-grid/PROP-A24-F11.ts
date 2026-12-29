import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F11',
  title: 'Currency, percent and unit',
  expected:
    'The currency comes from the descriptor; 15 in a percent stores 0.15.',
  code: "descriptors.price = { numberFormat: { style: 'currency', currency: 'EUR' } };",
  locales: ['de-DE', 'en-IE', 'ja-JP'],
  controls: [
    choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY']),
    choice('unit', 'unitDisplay', 'short', ['short', 'long', 'narrow']),
  ],
  grid: (values) => ({
    value: { price: 1299, discount: 0.15, width: 240 },
    descriptors: {
      price: {
        numberFormat: {
          style: 'currency',
          currency: String(values['currency']),
        },
      },
      discount: { numberFormat: { style: 'percent' } },
      width: {
        numberFormat: {
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: values['unit'] as 'short' | 'long' | 'narrow',
        },
      },
    },
  }),
});
