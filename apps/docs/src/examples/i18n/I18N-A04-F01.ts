import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { formattingExample, lines } from '../../lib/i18n-formatting-example.js';
import { choice } from '../../lib/element-example.js';

export default formattingExample({
  featureId: 'I18N-A04-F01',
  title: 'Number formatting',
  description: 'Numbers with the grouping and decimal marks of each locale.',
  expectedBehavior:
    'The output follows Intl: 1,234.5 in English is 1.234,5 in German. The numbering system can be set apart from the language. NaN and infinity are written, not thrown.',
  api: [
    {
      kind: 'function',
      name: 'formatNumber(value, locale, options)',
      description: '`options` are those of `Intl.NumberFormat`.',
    },
  ],
  controls: [
    { name: 'value', label: 'Value', type: 'text', default: '1234.5' },
    choice('numberingSystem', 'Numbering system', 'latn', [
      'latn',
      'arab',
      'deva',
      'thai',
    ]),
  ],
  code: `import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';

formatNumber(1234.5, 'de'); // "1.234,5"
formatNumber(12, 'en', { numberingSystem: 'arab' }); // "١٢"`,
  draw(target, locale, { value, numberingSystem }) {
    target.append(
      lines(target.ownerDocument, [locale, 'en', 'de'], (each) =>
        formatNumber(Number(value), each, {
          numberingSystem: String(numberingSystem),
        }),
      ),
    );
  },
});
