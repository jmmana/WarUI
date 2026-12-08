import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, {\n      grouping: {\n        groupBy: ['region'],\n        grandTotal: 'bottom',\n        emptyAggregateText: 'no data',\n        columns: salesColumns.map((c) =>\n          c.id !== 'revenue'\n            ? c\n            : {\n                ...c,\n                aggregateLabel: '\u03a3',\n                aggregateFormatter: (value, _name, _context, locale) =>\n                  new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value as number),\n              },\n        ),\n      },\n    });\n    demo.select('Locale', [['en-US', 'English'], ['de-DE', 'German'], ['es-CO', 'Spanish']], (locale) => kit.setLocale(locale));\n    demo.toggle('Filter out every row', false, (on) => kit.setFilter(on ? () => false : undefined));\n    const out = demo.code('Export');\n    demo.button('Export formatted', () => (out.textContent = kit.toText().split('\\n').slice(0, 5).join('\\n')));\n    demo.button('Export raw', () => (out.textContent = kit.toText({ formatted: false }).split('\\n').slice(0, 5).join('\\n')));";

export default {
  featureId: 'GRID-A16-F10',
  title: 'Aggregate formatting and empty values',
  description:
    'Aggregate cells use their own formatter, prefix label and empty placeholder, separate from the leaf cells. Formatting is locale-aware, so totals read naturally.',
  expectedBehavior:
    'Aggregates have their own formatter, label and empty text. Change the locale, filter everything out, or compare raw and formatted export.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].aggregateFormatter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].aggregateLabel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.emptyAggregateText',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.locale',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        grandTotal: 'bottom',
        emptyAggregateText: 'no data',
        columns: salesColumns.map((c) =>
          c.id !== 'revenue'
            ? c
            : {
                ...c,
                aggregateLabel: 'Σ',
                aggregateFormatter: (value, _name, _context, locale) =>
                  new Intl.NumberFormat(locale, {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(value as number),
              },
        ),
      },
    });
    demo.select(
      'Locale',
      [
        ['en-US', 'English'],
        ['de-DE', 'German'],
        ['es-CO', 'Spanish'],
      ],
      (locale) => kit.setLocale(locale),
    );
    demo.toggle('Filter out every row', false, (on) =>
      kit.setFilter(on ? () => false : undefined),
    );
    const out = demo.code('Export');
    demo.button(
      'Export formatted',
      () => (out.textContent = kit.toText().split('\n').slice(0, 5).join('\n')),
    );
    demo.button(
      'Export raw',
      () =>
        (out.textContent = kit
          .toText({ formatted: false })
          .split('\n')
          .slice(0, 5)
          .join('\n')),
    );
  },
} satisfies Example;
