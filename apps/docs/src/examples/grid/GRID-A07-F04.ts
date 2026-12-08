import {
  createGrid,
  createNumberColumn,
  type NegativeStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const revenue = createNumberColumn({
  type: 'number',
  locale: 'de-DE',
  numberFormat: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  negativeStyle: 'parentheses',
  nullAs: '\u2014',
});
revenue.renderCell(cellElement, row.revenue);
const sorted = revenue.sort(rows, (r) => r.revenue);`;

interface Metric {
  name: string;
  units: number;
  revenue: number | null;
  growth: number;
}

const metrics: Metric[] = [
  { name: 'North', units: 12345, revenue: 1234567.5, growth: 0.125 },
  { name: 'South', units: 800, revenue: -2500, growth: -0.04 },
  { name: 'East', units: 45, revenue: 980, growth: 0.5 },
  { name: 'West', units: 9, revenue: null, growth: 0 },
];

export default {
  featureId: 'GRID-A07-F04',
  title: 'Number column type',
  description:
    'The number column type right-aligns values and formats them with Intl.NumberFormat, with numeric sorting and a negative style.',
  expectedBehavior:
    'All numeric cells reformat immediately. Sorting stays numeric regardless of the display format. Negative values follow the selected style.',
  controls: [],
  api: [
    { kind: 'Option', name: 'type', description: "'number'." },
    {
      kind: 'Option',
      name: 'numberFormat',
      description: 'Intl.NumberFormat options.',
    },
    { kind: 'Option', name: 'locale', description: 'Locale tag.' },
    {
      kind: 'Option',
      name: 'align',
      description: "Defaults to 'right'.",
    },
    {
      kind: 'Option',
      name: 'negativeStyle',
      description: "'minus', 'parentheses' or 'red'.",
    },
    {
      kind: 'Option',
      name: 'nullAs',
      description: 'Text shown for null and undefined.',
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
    const rows = (head: Metric[]): Metric[] => [
      ...head,
      ...Array.from({ length: 496 }, (_, i) => ({
        name: `Region ${i + 5}`,
        units: 100 + ((i * 53) % 9000),
        revenue: 1000 + ((i * 7919) % 900000) + 0.25,
        growth: ((i * 13) % 100) / 400 - 0.1,
      })),
    ];
    const grid = createGrid<Metric>({
      batching: 'sync',
      rows: rows(metrics),
      columns: [
        { id: 'name', field: 'name', header: 'Region', width: 150 },
        { id: 'units', field: 'units', header: 'Units', width: 130 },
        { id: 'revenue', field: 'revenue', header: 'Revenue', width: 170 },
        { id: 'growth', field: 'growth', header: 'Growth', width: 120 },
      ],
      getRowId: (row) => row.name,
    });
    let cols: Record<string, ReturnType<typeof createNumberColumn>> = {};
    const demo = mountGridDemo(target, {
      grid,
      label: 'Metrics',
      selection: 'none',
      renderCell: (cell, _row, columnId, value) => {
        const col = cols[columnId];
        if (!col) return false;
        col.renderCell(cell, value as number | null);
      },
    });
    const status = demo.output('Revenue order', '', 'Revenue order');
    let locale = 'en-US';
    let notation = 'standard';
    let negative = 'minus';
    let min = 2;
    let max = 2;
    let useGrouping = true;
    let sorted = false;
    const update = () => {
      const hi = Math.max(0, Math.min(20, max));
      const lo = Math.min(hi, Math.max(0, min));
      const common = { locale, negativeStyle: negative as NegativeStyle };
      const n = notation as Intl.NumberFormatOptions['notation'];
      const revenue = createNumberColumn({
        ...common,
        numberFormat: {
          minimumFractionDigits: lo,
          maximumFractionDigits: hi,
          useGrouping,
          notation: n,
        },
      });
      cols = {
        units: createNumberColumn({
          ...common,
          numberFormat: { useGrouping, notation: n },
        }),
        revenue,
        growth: createNumberColumn({
          ...common,
          numberFormat: { style: 'percent', maximumFractionDigits: 1 },
        }),
      };
      const head = sorted ? revenue.sort(metrics, (m) => m.revenue) : metrics;
      grid.setRows(rows(head));
      demo.refresh();
      status.value = head
        .map((m) => (m.revenue === null ? 'empty' : String(m.revenue)))
        .join(', ');
    };
    const choose = (
      label: string,
      values: string[],
      set: (v: string) => void,
    ) =>
      demo.select(
        label,
        values.map((v) => [v, v] as const),
        (v) => {
          set(v);
          update();
        },
      );
    choose('Locale', ['en-US', 'de-DE', 'fr-FR', 'ja-JP'], (v) => (locale = v));
    choose(
      'Notation',
      ['standard', 'compact', 'scientific'],
      (v) => (notation = v),
    );
    choose(
      'Negative style',
      ['minus', 'parentheses', 'red'],
      (v) => (negative = v),
    );
    demo.input(
      'Min fraction digits',
      { type: 'number', min: '0', max: '20', value: '2' },
      (v) => {
        min = Number(v) || 0;
        update();
      },
    );
    demo.input(
      'Max fraction digits',
      { type: 'number', min: '0', max: '20', value: '2' },
      (v) => {
        max = Number(v) || 0;
        update();
      },
    );
    demo.toggle('Use grouping', true, (on) => {
      useGrouping = on;
      update();
    });
    demo.button('Sort by revenue', () => {
      sorted = true;
      update();
    });
    update();
  },
} satisfies Example;
