import {
  ariaRowCount,
  buildOffsets,
  createColVirtualizer,
  createRowVirtualizer,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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

// ── constants ──────────────────────────────────────────────────────────────

const VIEWPORT_H = 300;
const VIEWPORT_W = 500;
const ROW_H = 32;
const ROWS = 2000;
// Mixed widths: repeating pattern of 5 sizes so offset computation is non-trivial.
const PATTERN = [60, 240, 100, 180, 80];
const TOTAL_COLS = 500;
const UNVIRT_CAP = 100;

function makeWidths(n: number): number[] {
  return Array.from({ length: n }, (_, i) => PATTERN[i % PATTERN.length]!);
}

// ── example ────────────────────────────────────────────────────────────────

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
      description: 'Column width in CSS pixels. Defaults to defaultColumnWidth (100).',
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
    const doc = target.ownerDocument;

    // ── controls ──────────────────────────────────────────────────────────
    const colCount = (() => {
      const el = doc.createElement('select');
      for (const n of [20, 100, TOTAL_COLS, 2000])
        el.add(new Option(String(n), String(n)));
      el.value = String(TOTAL_COLS);
      const wrap = doc.createElement('label');
      wrap.append('Column count ', el);
      return { el, wrap };
    })();

    const widthMode = (() => {
      const el = doc.createElement('select');
      el.add(new Option('mixed random', 'mixed'));
      el.add(new Option('uniform 100 px', 'uniform'));
      const wrap = doc.createElement('label');
      wrap.append('Width mode ', el);
      return { el, wrap };
    })();

    const virtToggle = doc.createElement('input');
    virtToggle.type = 'checkbox';
    virtToggle.checked = true;
    const virtLabel = doc.createElement('label');
    virtLabel.append(virtToggle, ' Column virtualization');

    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');

    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Column readout');

    // ── layout ────────────────────────────────────────────────────────────
    // A two-pane grid: sticky header + scrolling body, both virtualised.
    const wrapper = doc.createElement('div');
    wrapper.style.cssText = `position:relative;border:1px solid #8886;overflow:hidden;`;
    wrapper.style.blockSize = `${VIEWPORT_H}px`;
    wrapper.style.inlineSize = `${VIEWPORT_W}px`;

    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    header.setAttribute('aria-label', 'Column headers');
    header.style.cssText = `
      position:sticky;top:0;z-index:1;
      display:block;block-size:${ROW_H}px;
      overflow:hidden;background:var(--war-color-surface,#fff);
      border-block-end:1px solid #8886;
    `;

    // Horizontal scroller (body rows + spacer for scrollbar).
    const scroller = doc.createElement('div');
    scroller.setAttribute('role', 'grid');
    scroller.setAttribute('aria-label', 'Products');
    scroller.tabIndex = 0;
    scroller.style.cssText = `
      position:relative;
      block-size:${VIEWPORT_H - ROW_H}px;
      overflow:auto;
    `;

    // Spacer gives the scrollbar the correct width.
    const spacer = doc.createElement('div');
    spacer.style.cssText = `position:relative;min-block-size:100%;`;
    scroller.append(spacer);

    wrapper.append(header, scroller);

    // ── virtualizers ──────────────────────────────────────────────────────
    let widths: number[] = makeWidths(TOTAL_COLS);
    const offsets = buildOffsets(widths);
    const totalW = offsets[offsets.length - 1]! + (widths[widths.length - 1] ?? 0);

    const colV = createColVirtualizer({
      columns: widths.map((w) => ({ width: w })),
      viewportWidth: VIEWPORT_W,
      scrollLeft: 0,
      overscanColumns: 1,
    });

    const rowV = createRowVirtualizer({
      rowCount: ROWS,
      rowHeight: ROW_H,
      viewportHeight: VIEWPORT_H - ROW_H,
    });

    // ── render loop ───────────────────────────────────────────────────────
    const render = () => {
      const { start: cs, end: ce } = colV.getRenderedColumnRange();
      const { start: rs, end: re } = rowV.getRenderedRowRange();
      const tw = colV.getTotalWidth();
      spacer.style.inlineSize = `${tw}px`;
      spacer.style.blockSize = `${rowV.getTotalHeight()}px`;

      // Header cells — same offsets as body, so alignment is guaranteed.
      header.style.inlineSize = `${tw}px`;
      const headCells: HTMLElement[] = [];
      for (let c = cs; c < ce; c++) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'columnheader');
        cell.setAttribute('aria-colindex', String(c + 1));
        const left = colV.getColumnOffset(c);
        const w = colV.getColumnWidth(c);
        cell.style.cssText = `
          position:absolute;top:0;
          inset-inline-start:${left}px;
          inline-size:${w}px;
          block-size:${ROW_H}px;
          overflow:hidden;white-space:nowrap;
          border-inline-end:1px solid #ccc;
          font-size:.75rem;padding-inline:4px;
          display:flex;align-items:center;
        `;
        cell.textContent = `C${c + 1}`;
        headCells.push(cell);
      }
      header.replaceChildren(...headCells);

      // Body rows.
      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(ROWS, 'exact', 1)),
      );
      scroller.setAttribute('aria-colcount', String(widths.length));
      const bodyRows: HTMLElement[] = [];
      for (let r = rs; r < re; r++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(r + 2)); // +2 for 1-based + header
        row.style.cssText = `
          position:absolute;inset-inline-start:0;inset-inline-end:0;
          block-size:${ROW_H}px;
          block-start:${r * ROW_H}px;
        `;
        // Apply the scroll offset to body rows so they track horizontal scroll.
        const topPx = r * ROW_H;
        row.style.cssText = `
          position:absolute;
          inset-inline-start:0;inset-inline-end:0;
          top:${topPx}px;
          block-size:${ROW_H}px;
        `;
        for (let c = cs; c < ce; c++) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.setAttribute('aria-colindex', String(c + 1));
          const left = colV.getColumnOffset(c);
          const w = colV.getColumnWidth(c);
          cell.style.cssText = `
            position:absolute;top:0;
            inset-inline-start:${left}px;
            inline-size:${w}px;
            block-size:${ROW_H}px;
            overflow:hidden;white-space:nowrap;
            border-inline-end:1px solid #eee;
            font-size:.75rem;padding-inline:4px;
            display:flex;align-items:center;
          `;
          cell.textContent = c === 0 ? `R${r + 1}` : `${r + 1}-${c + 1}`;
          row.append(cell);
        }
        bodyRows.push(row);
      }
      spacer.replaceChildren(...bodyRows);

      readout.value =
        `Total cols: ${widths.length}, rendered: ${ce - cs}, ` +
        `first ${ce > cs ? cs : 'none'}, last ${ce > cs ? ce - 1 : 'none'}`;
    };

    colV.onRenderedRangeChange(render);
    rowV.onRenderedRangeChange(render);

    scroller.addEventListener('scroll', () => {
      colV.setScrollLeft(scroller.scrollLeft);
      rowV.setScrollTop(scroller.scrollTop);
    });

    // ── apply controls ────────────────────────────────────────────────────
    const apply = () => {
      let n = Number(colCount.el.value);
      const mode = widthMode.el.value;
      const on = virtToggle.checked;
      const capped = !on && n > UNVIRT_CAP;
      if (capped) n = UNVIRT_CAP;
      warning.textContent = capped
        ? `Virtualization is off: capped at ${UNVIRT_CAP} columns.`
        : '';
      widths = mode === 'uniform'
        ? Array(n).fill(100)
        : makeWidths(n);
      colV.setColumns(widths.map((w) => ({ width: w })));
      colV.setColumnVirtualization(on);
      render();
    };

    colCount.el.addEventListener('change', apply);
    widthMode.el.addEventListener('change', apply);
    virtToggle.addEventListener('change', apply);

    target.append(colCount.wrap, widthMode.wrap, virtLabel, warning, readout, wrapper);
    apply();
  },
} satisfies Example;
