import { compareText } from '@warlockcode/warui-core/i18n/compare-text';
import { formattingExample, make } from '../../lib/i18n-formatting-example.js';
import { check, choice } from '../../lib/element-example.js';

const WORDS = ['z', 'ä', 'a', 'A', 'item 10', 'item 2', 'Ω'];

export default formattingExample({
  featureId: 'I18N-A04-F08',
  title: 'Collation and sorting',
  description: 'Text sorted with the rules of the locale.',
  expectedBehavior:
    'Intl.Collator orders the list: "ä" is next to "a" in German and after "z" in Swedish. Sensitivity decides whether case and accents count, and numeric puts "item 2" before "item 10".',
  api: [
    {
      kind: 'function',
      name: 'compareText(a, b, locale, options)',
      description: 'For `Array.sort`; `options` are those of `Intl.Collator`.',
    },
  ],
  language: 'sv',
  controls: [
    choice('sensitivity', 'Sensitivity', 'variant', [
      'base',
      'accent',
      'case',
      'variant',
    ]),
    check('numeric', 'Numeric sort', true),
  ],
  code: `import { compareText } from '@warlockcode/warui-core/i18n/compare-text';

names.sort((a, b) => compareText(a, b, 'sv', { numeric: true }));
compareText('a', 'A', 'en', { sensitivity: 'base' }); // 0`,
  draw(target, locale, { sensitivity, numeric }) {
    const doc = target.ownerDocument;
    for (const each of new Set([locale, 'de'])) {
      const list = make(doc, 'ol', '', { lang: each, 'aria-label': each });
      const sorted = [...WORDS].sort((a, b) =>
        compareText(a, b, each, {
          sensitivity: sensitivity as 'base',
          numeric: Boolean(numeric),
        }),
      );
      list.append(...sorted.map((word) => make(doc, 'li', word)));
      target.append(make(doc, 'p', each), list);
    }
  },
});
