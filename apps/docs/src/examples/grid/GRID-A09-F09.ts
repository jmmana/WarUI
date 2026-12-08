import { createRowSorter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const options = { sortLocale: 'en' };\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, options);\nsort.sortColumn('name');\ndemo.select('Locale', [['en', 'English'], ['sv', 'Swedish']], (value) => {\n  options.sortLocale = value;\n  const live = createRowSorter<(typeof sortSamples)[number]>((row) => row.name, options);\n  demo.output('First and last', '', 'Order').textContent = [...new Set(live(sortSamples, [{ columnId: 'name', direction: 'asc' }]).map((r) => r.name).filter(Boolean))].join(' < ');\n});";

export default {
  featureId: 'GRID-A09-F09',
  title: 'Locale-Aware Collation with Intl.Collator',
  description:
    'String sorting uses Intl.Collator, so accented letters, language-specific letters and case are ordered correctly for the chosen locale. Developers can set the locale and the collator options (sensitivity, caseFirst, ignorePunctuation) globally or per column. The grid creates one collator per configuration and reuses it, which keeps sorting fast.',
  expectedBehavior:
    'With Swedish, Å and Ö sort after Z; with English they sort with A and O.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortLocale',
      description: 'BCP 47 locale of the collator.',
    },
    {
      kind: 'Option',
      name: 'collatorOptions',
      description: 'Intl.Collator options.',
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
    const options = { sortLocale: 'en' };
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      options,
    );
    sort.sortColumn('name');
    demo.select(
      'Locale',
      [
        ['en', 'English'],
        ['sv', 'Swedish'],
      ],
      (value) => {
        options.sortLocale = value;
        const live = createRowSorter<(typeof sortSamples)[number]>(
          (row) => row.name,
          options,
        );
        demo.output('First and last', '', 'Order').textContent = [
          ...new Set(
            live(sortSamples, [{ columnId: 'name', direction: 'asc' }])
              .map((r) => r.name)
              .filter(Boolean),
          ),
        ].join(' < ');
      },
    );
  },
} satisfies Example;
