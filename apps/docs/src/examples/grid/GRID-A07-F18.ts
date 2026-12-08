import type { Example } from '../../lib/examples.js';
import { createColumnSummaries } from '@warlockcode/warui-core';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
} from './_demo/index.js';

const source =
  "import { createColumnSummaries } from '@warlockcode/warui-core';\nimport { createPeople, createPeopleGrid, mountGridDemo } from './_demo/index.js';\n\n    const all = createPeople(300);\n    const grid = createPeopleGrid(300);\n    const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });\n    let rows = all;\n    const summaries = createColumnSummaries<(typeof all)[number]>({\n      getRows: () => rows,\n      getAllRows: () => all,\n      columns: [\n        { id: 'name', footerRenderer: ({ rows: shown }) => `${shown.length} people` },\n        { id: 'age', footerAggregate: 'avg', footerLabel: 'avg' },\n        { id: 'balance', footerAggregate: 'sum', footerLabel: 'sum', valueFormatter: (v) => usd.format(v as number) },\n        { id: 'active', footerRenderer: ({ rows: shown }) => `${shown.filter((p) => !p.active).length} inactive` },\n      ],\n    });\n    const demo = mountGridDemo(target, {\n      grid,\n      pinnedBottomRows: () => [{ footer: true } as never],\n      pinnedText: (_row, columnId) => summaries.text(columnId),\n    });\n    demo.input('Company contains', { type: 'search' }, (text) => {\n      rows = all.filter((p) => p.company.toLowerCase().includes(text.toLowerCase()));\n      grid.setRows(rows);\n    });";

export default {
  featureId: 'GRID-A07-F18',
  title: 'Footer templates and column summaries',
  description:
    "Columns can declare a `footer` that renders a summary row cell. The cell is either a built-in aggregate (sum, avg, min, max, count) shown with the column's formatter, or a custom framework template. Footers update with filtering, and can be configured to aggregate visible rows or all rows.",
  expectedBehavior:
    'A footer row shows the balance sum, the average age and a custom count of inactive people. Filtering the rows updates it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'footer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'footerAggregate',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'footerRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'FooterRendererProps',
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
    const all = createPeople(300);
    const grid = createPeopleGrid(300);
    const usd = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });
    let rows = all;
    const summaries = createColumnSummaries<(typeof all)[number]>({
      getRows: () => rows,
      getAllRows: () => all,
      columns: [
        {
          id: 'name',
          footerRenderer: ({ rows: shown }) => `${shown.length} people`,
        },
        { id: 'age', footerAggregate: 'avg', footerLabel: 'avg' },
        {
          id: 'balance',
          footerAggregate: 'sum',
          footerLabel: 'sum',
          valueFormatter: (v) => usd.format(v as number),
        },
        {
          id: 'active',
          footerRenderer: ({ rows: shown }) =>
            `${shown.filter((p) => !p.active).length} inactive`,
        },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      pinnedBottomRows: () => [{ footer: true } as never],
      pinnedText: (_row, columnId) => summaries.text(columnId),
    });
    demo.input('Company contains', { type: 'search' }, (text) => {
      rows = all.filter((p) =>
        p.company.toLowerCase().includes(text.toLowerCase()),
      );
      grid.setRows(rows);
    });
  },
} satisfies Example;
