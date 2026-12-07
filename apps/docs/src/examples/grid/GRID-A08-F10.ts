import { createColumnModel, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const model = createColumnModel({
  columns: [
    { id: 'symbol', pinned: 'left' },
    ...metrics,
    { id: 'actions', pinned: 'right' },
  ],
  onColumnPinned: (e) => log(e.columnId, e.side, e.source),
});
model.setColumnPinned('metric-3', 'left');
const { left, center, right } = model.getColumnRegions();
model.getAriaColIndex('actions'); // position in left, centre, right order`;

const WIDTH = 110;
const METRICS = 38;
const ids = [
  'symbol',
  ...Array.from({ length: METRICS }, (_, i) => `metric-${i + 1}`),
  'actions',
];
const label = (id: string) =>
  id === 'symbol'
    ? 'Symbol'
    : id === 'actions'
      ? 'Actions'
      : `Metric ${id.slice(7)}`;

export default {
  featureId: 'GRID-A08-F10',
  title: 'Left and right column pinning',
  description:
    'Pin columns to the left or right edge so they stay visible while the centre columns scroll horizontally.',
  expectedBehavior:
    'Pinned regions stay fixed while the centre scrolls. Vertical scrolling stays synchronized across all regions because rows are shared. A shadow divider appears when centre content is scrolled under a pinned region.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columnDef.pinned ('left' | 'right' | null)",
      description: 'Initial pin side of a column.',
    },
    {
      kind: 'Method',
      name: 'api.setColumnPinned',
      description: 'Pins or unpins a column.',
    },
    {
      kind: 'Event',
      name: 'columnPinned',
      description: 'Fires with columnId, side, previousSide and source.',
    },
    {
      kind: 'Method',
      name: 'getColumnRegions',
      description: 'Lists column ids per region in display order.',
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
    let rowCount = 15;
    const model = createColumnModel({
      columns: ids.map((id) => ({
        id,
        pinned: id === 'symbol' ? 'left' : id === 'actions' ? 'right' : null,
      })),
      defaultColumnDef: { width: WIDTH },
      onColumnPinned: (e) => {
        log.add(
          `columnPinned ${e.columnId} side=${e.side ?? 'none'} source=${e.source}`,
        );
      },
    });
    type Position = { n: number };
    const valueOf = (id: string, n: number) =>
      id === 'symbol'
        ? `SYM${n + 1}`
        : id === 'actions'
          ? 'Trade'
          : `${(n + 1) * Number(id.slice(7))}`;
    const build = () =>
      createGrid<Position>({
        batching: 'sync',
        rows: Array.from({ length: rowCount }, (_, n) => ({ n })),
        columns: model.getDisplayOrder().map((id) => ({
          id,
          header: label(id),
          width: WIDTH,
          valueGetter: (row: Position) => valueOf(id, row.n),
        })),
        getRowId: (row) => String(row.n),
      });
    let shadowsOn = true;
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Positions',
      selection: 'none',
      editable: [],
      height: 340,
      pinned: () =>
        Object.fromEntries(
          ids.map((id) => [id, model.getColumnPinned(id) ?? undefined]),
        ),
      decorateHeader: (cell, columnId) => {
        cell.dataset.column = columnId;
        const side = model.getColumnPinned(columnId);
        if (side) cell.dataset.pinned = side;
      },
    });
    const log = demo.log('Event log', 'Event log');
    const shadows = () => {
      const el = demo.view.gridElement;
      const max = el.scrollWidth - el.clientWidth;
      const leftShadow = shadowsOn && el.scrollLeft > 0;
      const rightShadow = shadowsOn && el.scrollLeft < max - 1;
      const { left, right } = model.getColumnRegions();
      for (const cell of el.querySelectorAll<HTMLElement>('[data-pinned]')) {
        const id = cell.dataset.column!;
        const edgeLeft = cell.dataset.pinned === 'left' && id === left.at(-1);
        const edgeRight = cell.dataset.pinned === 'right' && id === right[0];
        cell.style.boxShadow =
          (edgeLeft && leftShadow) || (edgeRight && rightShadow)
            ? `${edgeLeft ? '' : '-'}4px 0 6px -2px rgba(0,0,0,0.27)`
            : '';
      }
    };
    const render = () => {
      demo.grid.dispose();
      demo.setGrid(build());
      shadows();
    };
    const column = demo.select(
      'Column',
      ids.map((id) => [id, label(id)] as const),
      () => syncSelect(),
    );
    const side = demo.select(
      'Pin side',
      [
        ['left', 'Left'],
        ['none', 'None'],
        ['right', 'Right'],
      ],
      (value) => {
        model.setColumnPinned(
          column.value,
          value === 'none' ? null : (value as 'left' | 'right'),
        );
        render();
      },
    );
    const syncSelect = () => {
      side.value = model.getColumnPinned(column.value) ?? 'none';
    };
    demo.toggle('Shadow dividers', true, (on) => {
      shadowsOn = on;
      shadows();
    });
    demo.input(
      'Rows',
      { type: 'range', min: '5', max: '60', value: '15' },
      (value) => {
        rowCount = Number(value);
        render();
      },
    );
    demo.view.gridElement.addEventListener('scroll', shadows);
    syncSelect();
  },
} satisfies Example;
