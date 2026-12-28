import { formatCurrency } from '@warlockcode/warui-core/i18n/formatters';
import { formattingExample, lines } from '../../lib/i18n-formatting-example.js';
import { choice } from '../../lib/element-example.js';

export default formattingExample({
  featureId: 'I18N-A04-F02',
  title: 'Currency formatting',
  description:
    'Money with the symbol, position and decimals of locale and currency.',
  expectedBehavior:
    'The currency is always named by its ISO code. The symbol and its place follow the locale; the decimals follow the currency (none for JPY, three for KWD).',
  api: [
    {
      kind: 'function',
      name: 'formatCurrency(value, currency, locale, options)',
      description: '`currency` is an ISO 4217 code.',
    },
  ],
  language: 'fr',
  controls: [
    choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY', 'KWD', 'COP']),
    { name: 'amount', label: 'Amount', type: 'number', default: -1234.5 },
  ],
  code: `import { formatCurrency } from '@warlockcode/warui-core/i18n/formatters';

formatCurrency(5, 'EUR', 'fr'); // "5,00 €"
formatCurrency(5, 'JPY', 'en'); // "¥5"`,
  draw(target, locale, { currency, amount }) {
    target.append(
      lines(target.ownerDocument, [locale, 'en'], (each) =>
        formatCurrency(Number(amount), String(currency), each),
      ),
    );
  },
});
