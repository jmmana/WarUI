import { inferSortType } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);\ndemo.output('Detected types', ['amount', 'due', 'done', 'name'].map((id) => `${id}: ${inferSortType(sortSamples.map((row) => row[id as 'amount']))}`).join(', '));\nfor (const id of ['amount', 'due', 'done'])\n  demo.button(`Sort ${id}`, () => sort.sortColumn(id));";

export default {
  featureId: 'GRID-A09-F07',
  title: 'Type-Aware Default Comparators',
  description:
    "The grid selects a comparator from the column's data type. Numbers compare numerically, dates compare chronologically, booleans place false before true in ascending order, and strings use collation. This prevents common mistakes such as '100' sorting before '9'. The cellDataType setting declares the type explicitly; without it the grid infers the type from sample values.",
  expectedBehavior:
    'Amounts order numerically, dates chronologically and false before true.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.type',
      description: 'number, date, boolean or string',
    },
    { kind: 'Option', name: 'inferred when omitted.', description: '' },
    {
      kind: 'Option',
      name: 'builtInSortComparators',
      description: 'The comparator of each type.',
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
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    demo.output(
      'Detected types',
      ['amount', 'due', 'done', 'name']
        .map(
          (id) =>
            `${id}: ${inferSortType(sortSamples.map((row) => row[id as 'amount']))}`,
        )
        .join(', '),
    );
    for (const id of ['amount', 'due', 'done'])
      demo.button(`Sort ${id}`, () => sort.sortColumn(id));
  },
} satisfies Example;
