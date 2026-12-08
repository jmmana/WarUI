import type { Example } from '../../lib/examples.js';
import { createColumnSet } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createColumnSet } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const warnings: string[] = [];\n    const columns = createColumnSet({\n      columnTypes: {\n        percentChange: {\n          extends: 'number',\n          width: 130,\n          valueFormatter: (value: number) =>\n            `${value >= 0 ? '\u25b2' : '\u25bc'} ${Math.abs(value).toFixed(1)}%`,\n        },\n        sku: { width: 160, valueFormatter: (value: string) => `SKU-${value}` },\n      },\n      columns: [\n        { id: 'item', field: 'item', header: 'Item' },\n        { id: 'code', field: 'code', header: 'SKU', type: 'sku' },\n        { id: 'change', field: 'change', header: 'Change', type: 'percentChange' },\n        { id: 'note', field: 'note', header: 'Note', type: 'sparkle' },\n      ],\n      onWarning: (message) => warnings.push(message),\n    });\n    const demo = mountGridDemo(target, {\n      label: 'Catalog',\n      data: Array.from({ length: 40 }, (_, i) => ({\n        id: i,\n        item: `Item ${i + 1}`,\n        code: String(1000 + i),\n        change: ((i * 37) % 21) - 10,\n        note: 'plain',\n      })),\n      columns: columns.getColumns() as never,\n      cellClass: (_row, columnId, value) =>\n        columnId !== 'change' ? undefined : Number(value) >= 0 ? 'is-positive' : 'is-negative',\n    });\n    demo.code('Warnings', warnings.join('\\n'));";

export default {
  featureId: 'GRID-A07-F13',
  title: 'Custom reusable column types',
  description:
    "Apps register named column types in `columnTypes`, each a partial column definition. Columns reference them by name and can stack several, for example ['currency','editableMoney']. This centralizes conventions across many grids and makes the 'custom' type a first-class extension point.",
  expectedBehavior:
    'Change uses the app type "percentChange" and SKU uses "sku", registered once and reused; an unknown type warns and falls back to text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnTypes',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'type',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'registerColumnType',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'GridDefaults',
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
    const warnings: string[] = [];
    const columns = createColumnSet({
      columnTypes: {
        percentChange: {
          extends: 'number',
          width: 130,
          valueFormatter: (value: number) =>
            `${value >= 0 ? '▲' : '▼'} ${Math.abs(value).toFixed(1)}%`,
        },
        sku: { width: 160, valueFormatter: (value: string) => `SKU-${value}` },
      },
      columns: [
        { id: 'item', field: 'item', header: 'Item' },
        { id: 'code', field: 'code', header: 'SKU', type: 'sku' },
        {
          id: 'change',
          field: 'change',
          header: 'Change',
          type: 'percentChange',
        },
        { id: 'note', field: 'note', header: 'Note', type: 'sparkle' },
      ],
      onWarning: (message) => warnings.push(message),
    });
    const demo = mountGridDemo(target, {
      label: 'Catalog',
      data: Array.from({ length: 40 }, (_, i) => ({
        id: i,
        item: `Item ${i + 1}`,
        code: String(1000 + i),
        change: ((i * 37) % 21) - 10,
        note: 'plain',
      })),
      columns: columns.getColumns() as never,
      cellClass: (_row, columnId, value) =>
        columnId !== 'change'
          ? undefined
          : Number(value) >= 0
            ? 'is-positive'
            : 'is-negative',
    });
    demo.code('Warnings', warnings.join('\n'));
  },
} satisfies Example;
