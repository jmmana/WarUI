import type { Example } from '../../lib/examples.js';
import { createColumnSet } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createColumnSet,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const warnings: string[] = [];
const columns = createColumnSet({
  columnTypes: {
    percentChange: {
      extends: 'number',
      width: 130,
      valueFormatter: (value: number) =>
        \`\${value >= 0 ? '▲' : '▼'} \${Math.abs(value).toFixed(1)}%\`,
    },
    sku: { width: 160, valueFormatter: (value: string) => \`SKU-\${value}\` },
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Catalog';
warGrid.rowData = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  item: \`Item \${i + 1}\`,
  code: String(1000 + i),
  change: ((i * 37) % 21) - 10,
  note: 'plain',
}));
warGrid.columns = columns.getColumns() as never;
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  cellClass: (_row, columnId, value) =>
    columnId !== 'change'
      ? undefined
      : Number(value) >= 0
        ? 'is-positive'
        : 'is-negative',
};
target.append(warGrid, panel);
addCode('Warnings', warnings.join('\\n'));
`;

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
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'type',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'registerColumnType',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'GridDefaults',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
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
