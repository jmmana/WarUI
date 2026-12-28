import { formatList } from '@warlockcode/warui-core/i18n/format-list';
import { formatUnit } from '@warlockcode/warui-core/i18n/format-unit';
import { formattingExample, lines } from '../../lib/i18n-formatting-example.js';
import { choice } from '../../lib/element-example.js';

export default formattingExample({
  featureId: 'I18N-A04-F07',
  title: 'Lists and units',
  description: 'Lists such as "A, B and C" and measures such as "5 km".',
  expectedBehavior:
    'Conjunctions and separators follow the locale, also with one or two items. Units use the names or symbols of the locale.',
  api: [
    {
      kind: 'function',
      name: 'formatList(items, locale, options)',
      description: '`options` are those of `Intl.ListFormat`.',
    },
    {
      kind: 'function',
      name: 'formatUnit(value, unit, locale, options)',
      description: '`unit` is an Intl unit such as "kilometer".',
    },
  ],
  language: 'es',
  controls: [
    { name: 'items', label: 'Items', type: 'text', default: 'Ana,Luis,Eva' },
    choice('type', 'List type', 'conjunction', ['conjunction', 'disjunction']),
    choice('unit', 'Unit', 'kilometer', ['kilometer', 'liter', 'celsius']),
    choice('unitDisplay', 'Unit display', 'short', ['short', 'long', 'narrow']),
  ],
  code: `import { formatList } from '@warlockcode/warui-core/i18n/format-list';
import { formatUnit } from '@warlockcode/warui-core/i18n/format-unit';

formatList(['A', 'B', 'C'], 'es'); // "A, B y C"
formatUnit(5, 'kilometer', 'en'); // "5 km"`,
  draw(target, locale, { items, type, unit, unitDisplay }) {
    const list = String(items).split(',').filter(Boolean);
    target.append(
      lines(target.ownerDocument, [locale, 'en'], (each) =>
        formatList(list, each, { type: type as 'conjunction' }),
      ),
      lines(target.ownerDocument, [locale, 'en'], (each) =>
        formatUnit(5.5, String(unit), each, {
          unitDisplay: unitDisplay as 'short',
        }),
      ),
    );
  },
});
