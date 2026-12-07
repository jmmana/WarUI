import {
  ariaRowCount,
  createColVirtualizer,
  createGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { createColVirtualizer } from '@warlockcode/warui-core';

const colV = createColVirtualizer({
  columns: mixedWidths,          // [{ width: 60 }, { width: 240 }, ...]
  viewportWidth: scroller.clientWidth,
  overscanColumns: 1,
  onRenderedRangeChange: render,
});
// Spacer gives the scrollbar the right width.
spacer.style.width = colV.getTotalWidth() + 'px';
// Offset drives every cell's absolute position in a virtualised row.
function renderCell(colIndex) {
  cell.style.left = colV.getColumnOffset(colIndex) + 'px';
  cell.style.width = colV.getColumnWidth(colIndex) + 'px';
}
scroller.addEventListener('scroll', () => {
  colV.setScrollLeft(scroller.scrollLeft);
});
const { start, end } = colV.getRenderedColumnRange(); // O(1) after scroll`;

const VIEWPORT_W = 500;
const ROWS = 2000;
// Mixed widths: repeating pattern of 5 sizes so offset computation is non-trivial.
const PATTERN = [60, 240, 100, 180, 80];
const TOTAL_COLS = 500;
const UNVIRT_CAP = 100;

function makeWidths(n: number): number[] {
  return Array.from({ length: n }, (_, i) => PATTERN[i % PATTERN.length]!);
}

interface Cell {
  readonly n: number;
}
const rows: Cell[] = Array.from({ length: ROWS }, (_, n) => ({ n }));

function buildGrid(widths: readonly number[]) {
  const columns: ColumnDef<Cell>[] = widths.map((width, c) => ({
    id: `c${c + 1}`,
    header: `C${c + 1}`,
    width,
    valueGetter: (row) => (c === 0 ? `R${row.n + 1}` : `${row.n + 1}-${c + 1}`),
  }));
  return createGrid<Cell>({
    batching: 'sync',
    getRowId: (row) => String(row.n),
    rows,
    columns,
  });
}

export default {
  featureId: 'GRID-A06-F02',
  title: 'Column virtualization',
  description:
    'Only the columns that intersect the horizontal viewport, plus an overscan buffer, are rendered. ' +
    'Column offsets use a prefix-sum index (built by buildOffsets), so lookups are O(1) and ' +
    'first/last-visible-column search on scroll is O(log n).',
  expectedBehavior:
    'The rendered column count tracks the viewport width plus overscan. ' +
    'Header cells and body cells share the same offset for each column index, staying pixel-aligned at every horizontal scroll position. ' +
    'Turning column virtualization off renders all columns up to a cap.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnVirtualization',
      description: 'Render only visible columns. Defaults to true.',
    },
    {
      kind: 'Option',
      name: 'columns[].width',
      description:
        'Column width in CSS pixels. Defaults to defaultColumnWidth (100).',
    },
    {
      kind: 'Method',
      name: 'getRenderedColumnRange',
      description: 'Half-open {start, end} of rendered column indices.',
    },
    {
      kind: 'Method',
      name: 'getColumnOffset(i)',
      description: 'Left edge of column i from the scroll origin — O(1).',
    },
    {
      kind: 'Function',
      name: 'buildOffsets',
      description: 'Builds a prefix-sum offset array from a widths array.',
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
    let count = TOTAL_COLS;
    let mode = 'mixed';
    let on = true;
    let widths: number[] = makeWidths(count);
    const demo = mountGridDemo(target, {
      grid: buildGrid(widths),
      label: 'Products',
      selection: 'single',
      editable: [],
    });
    const scroller = demo.view.gridElement;
    const warning = demo.output('Virtualization warning', '', 'Warning');
    warning.setAttribute('role', 'alert');
    const readout = demo.output('Column readout', '', 'Virtualizer');

    const colV = createColVirtualizer({
      columns: widths.map((w) => ({ width: w })),
      viewportWidth: scroller.clientWidth || VIEWPORT_W,
      scrollLeft: 0,
      overscanColumns: 1,
    });
    const render = () => {
      const { start, end } = colV.getRenderedColumnRange();
      scroller.setAttribute('aria-colcount', String(widths.length));
      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(ROWS, 'exact', 1)),
      );
      readout.value =
        `Total cols: ${widths.length}, rendered: ${end - start}, ` +
        `first ${end > start ? start : 'none'}, last ${end > start ? end - 1 : 'none'}`;
    };
    colV.onRenderedRangeChange(render);
    scroller.addEventListener('scroll', () =>
      colV.setScrollLeft(scroller.scrollLeft),
    );

    const apply = () => {
      let n = count;
      const capped = !on && n > UNVIRT_CAP;
      if (capped) n = UNVIRT_CAP;
      warning.value = capped
        ? `Virtualization is off: capped at ${UNVIRT_CAP} columns.`
        : '';
      widths = mode === 'uniform' ? Array(n).fill(100) : makeWidths(n);
      colV.setColumns(widths.map((w) => ({ width: w })));
      colV.setColumnVirtualization(on);
      demo.setGrid(buildGrid(widths));
      render();
    };
    demo.select(
      'Column count',
      [20, 100, TOTAL_COLS, 2000].map((n) => [String(n), String(n)] as const),
      (value) => {
        count = Number(value);
        apply();
      },
      String(TOTAL_COLS),
    );
    demo.select(
      'Width mode',
      [
        ['mixed', 'mixed random'],
        ['uniform', 'uniform 100 px'],
      ],
      (value) => {
        mode = value;
        apply();
      },
      'mixed',
    );
    demo.toggle('Column virtualization', true, (checked) => {
      on = checked;
      apply();
    });
    apply();
  },
} satisfies Example;
