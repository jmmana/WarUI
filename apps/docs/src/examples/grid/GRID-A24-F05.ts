import { createGrid, createNumberFormatting } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const fmt = createNumberFormatting({
  locale: 'en-US',
  columns: [{ id: 'quantity' }, { id: 'ratio', numberFormat: { style: 'percent' } }],
});
fmt.renderCell('quantity', cell, 1234567.89);`;

const rows = [
  {
    quantity: 1234567.89,
    ratio: 0.4567,
    population: 8000000000,
    distance: 42.195,
  },
  { quantity: 1500, ratio: 0.05, population: 1400000, distance: 1000 },
  { quantity: -0, ratio: 1, population: 330000000, distance: 7.5 },
];

export default {
  featureId: 'GRID-A24-F05',
  title: 'Locale-aware number formatting',
  description:
    'Format numbers with Intl.NumberFormat using a grid or column locale.',
  expectedBehavior:
    'All number cells are reformatted live. Sorting still orders numerically.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createNumberFormatting',
      description: 'Creates locale-aware number display helpers.',
    },
    {
      kind: 'Property',
      name: 'numberFormat',
      description: 'Intl.NumberFormatOptions of a column.',
    },
    {
      kind: 'Property',
      name: 'locale',
      description: 'Per-column locale override.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let tag = 'en-US';
    let min = 0;
    let max = 2;
    let notation = 'standard';
    let grouping = true;
    const create = () =>
      createNumberFormatting({
        locale: tag,
        columns: [
          {
            id: 'quantity',
            numberFormat: {
              minimumFractionDigits: min,
              maximumFractionDigits: Math.max(max, min),
              notation: notation as Intl.NumberFormatOptions['notation'],
              useGrouping: grouping,
            },
          },
          { id: 'ratio', numberFormat: { style: 'percent' } },
          { id: 'population', numberFormat: { notation: 'compact' } },
          {
            id: 'distance',
            numberFormat: { style: 'unit', unit: 'kilometer' },
          },
        ],
      });
    let fmt = create();
    const data = rows.map((row, i) => ({ ...row, id: i + 1 }));
    type Row = (typeof data)[number];
    const ids = ['quantity', 'ratio', 'population', 'distance'] as const;
    const grid = createGrid<Row>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      rows: data,
      columns: ids.map((id) => ({ id, field: id, header: id, width: 180 })),
    });
    const demo = mountGridDemo<Row>(target, {
      grid,
      label: 'Numbers',
      height: 180,
      renderCell(host, _row, columnId, value) {
        fmt.renderCell(columnId, host, value);
        // The accessible name belongs on the grid cell, not on the inner span.
        for (const name of ['aria-label', 'aria-description']) {
          const text = host.getAttribute(name);
          if (text === null) host.parentElement?.removeAttribute(name);
          else host.parentElement?.setAttribute(name, text);
          host.removeAttribute(name);
        }
      },
    });
    const update = () => {
      fmt = create();
      demo.refresh();
    };
    demo.select(
      'Locale',
      ['en-US', 'de-CH', 'hi-IN', 'fr-FR', 'ar-SA'].map((v) => [v, v] as const),
      (value) => {
        tag = value;
        update();
      },
      tag,
    );
    const digits = { type: 'number', min: '0', max: '6' };
    const clamp = (value: string) =>
      Math.min(6, Math.max(0, Number(value) || 0));
    demo.input(
      'Minimum fraction digits',
      { ...digits, value: '0' },
      (value) => {
        min = clamp(value);
        update();
      },
    );
    demo.input(
      'Maximum fraction digits',
      { ...digits, value: '2' },
      (value) => {
        max = clamp(value);
        update();
      },
    );
    demo.select(
      'Notation',
      ['standard', 'compact', 'scientific', 'engineering'].map(
        (v) => [v, v] as const,
      ),
      (value) => {
        notation = value;
        update();
      },
      notation,
    );
    demo.toggle('Use grouping', grouping, (on) => {
      grouping = on;
      update();
    });
    demo.button('Sort by quantity', () => {
      grid.setRows(fmt.sort(data, (r) => r.quantity));
    });
  },
} satisfies Example;
