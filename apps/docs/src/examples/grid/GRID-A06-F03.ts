import {
  ariaRowCount,
  createColVirtualizer,
  createRowVirtualizer,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `import { createRowVirtualizer } from '@warlockcode/warui-core';

const rowV = createRowVirtualizer({
  rowCount: 100_000,
  rowHeight: 32,
  viewportHeight: scroller.clientHeight,
  overscanRows: 5,
  overscanMode: 'directional', // larger buffer in scroll direction
  development: true,           // warn when clamping occurs
  onRenderedRangeChange: render,
});

// Raise overscan for fast scrolling, lower for dense content.
rowV.setOverscanRows(10);
rowV.setOverscanMode('symmetric');`;

// ── constants ──────────────────────────────────────────────────────────────

const VIEWPORT_H = 300;
const VIEWPORT_W = 500;
const ROW_H = 32;
const ROWS = 50_000;
const COLS = 8;
const COL_W = Math.floor(VIEWPORT_W / COLS);

// Overscan region colour (semi-transparent amber).
const OVERSCAN_COLOR = 'rgba(251,191,36,0.18)';
const VISIBLE_COLOR = 'transparent';

export default {
  featureId: 'GRID-A06-F03',
  title: 'Configurable overscan buffer',
  description:
    'The overscan buffer controls how many extra rows and columns are rendered outside the viewport. ' +
    'Larger values reduce blank flashes during fast scrolling at the cost of more DOM nodes. ' +
    'Directional mode skews the budget toward the current scroll direction.',
  expectedBehavior:
    'Moving the overscan sliders changes the shaded buffer region and the rendered node count immediately. ' +
    'In directional mode the buffer is larger ahead of the scroll direction. ' +
    'Negative or fractional values are clamped; a warning appears in dev mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'overscanRows / overscanColumns',
      description: 'Rows / columns rendered beyond each viewport edge.',
    },
    {
      kind: 'Option',
      name: 'overscanMode',
      description: "'symmetric' (default) or 'directional'.",
    },
    {
      kind: 'Method',
      name: 'setOverscanRows / setOverscanColumns',
      description: 'Update overscan at runtime. Triggers onRenderedRangeChange if range changes.',
    },
    {
      kind: 'Method',
      name: 'setOverscanMode',
      description: "Switch between 'symmetric' and 'directional' modes.",
    },
    {
      kind: 'Function',
      name: 'clampOverscan',
      description: 'Exported helper: clamps to a non-negative integer with optional dev warning.',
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
    const makeSlider = (label: string, min: number, max: number, def: number) => {
      const input = doc.createElement('input');
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.value = String(def);
      const out = doc.createElement('output');
      out.textContent = String(def);
      input.addEventListener('input', () => {
        out.textContent = input.value;
      });
      const wrap = doc.createElement('label');
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.gap = '0.5rem';
      wrap.append(label, input, out);
      return { input, out, wrap };
    };

    const rowSlider = makeSlider('Row overscan', 0, 30, 3);
    const colSlider = makeSlider('Column overscan', 0, 10, 1);

    const modeSelect = doc.createElement('select');
    modeSelect.add(new Option('symmetric', 'symmetric'));
    modeSelect.add(new Option('directional', 'directional'));
    const modeLabel = doc.createElement('label');
    modeLabel.style.display = 'flex';
    modeLabel.style.alignItems = 'center';
    modeLabel.style.gap = '0.5rem';
    modeLabel.append('Overscan mode', modeSelect);

    const showOutline = doc.createElement('input');
    showOutline.type = 'checkbox';
    showOutline.checked = true;
    const outlineLabel = doc.createElement('label');
    outlineLabel.append(showOutline, ' Show overscan outline');

    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');
    warning.style.color = 'var(--war-color-danger, red)';

    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Overscan readout');

    // ── layout ────────────────────────────────────────────────────────────
    const wrapper = doc.createElement('div');
    wrapper.style.cssText = `position:relative;border:1px solid #8886;overflow:hidden;`;
    wrapper.style.blockSize = `${VIEWPORT_H}px`;
    wrapper.style.inlineSize = `${VIEWPORT_W}px`;

    const headerRow = doc.createElement('div');
    headerRow.setAttribute('role', 'row');
    headerRow.style.cssText = `
      display:grid;grid-template-columns:repeat(${COLS},${COL_W}px);
      position:sticky;top:0;z-index:1;
      background:var(--war-color-surface,#fff);
      border-block-end:1px solid #8886;
      block-size:${ROW_H}px;
    `;
    for (let c = 0; c < COLS; c++) {
      const cell = doc.createElement('span');
      cell.setAttribute('role', 'columnheader');
      cell.style.cssText = `font-size:.75rem;padding-inline:4px;overflow:hidden;white-space:nowrap;border-inline-end:1px solid #ccc;display:flex;align-items:center;`;
      cell.textContent = `C${c + 1}`;
      headerRow.append(cell);
    }

    const scroller = doc.createElement('div');
    scroller.setAttribute('role', 'grid');
    scroller.setAttribute('aria-label', 'Demo grid');
    scroller.tabIndex = 0;
    scroller.style.cssText = `
      position:relative;block-size:${VIEWPORT_H - ROW_H}px;overflow:auto;
    `;
    const spacer = doc.createElement('div');
    spacer.style.position = 'relative';
    scroller.append(spacer);

    wrapper.append(headerRow, scroller);

    // ── virtualizers ──────────────────────────────────────────────────────
    const rowV = createRowVirtualizer({
      rowCount: ROWS,
      rowHeight: ROW_H,
      viewportHeight: VIEWPORT_H - ROW_H,
      overscanRows: 3,
    });

    const colV = createColVirtualizer({
      columns: Array.from({ length: COLS }, () => ({ width: COL_W })),
      viewportWidth: VIEWPORT_W,
      overscanColumns: 1,
    });

    const totalHeight = ROWS * ROW_H;

    // ── render loop ───────────────────────────────────────────────────────
    const render = () => {
      const { start: rs, end: re } = rowV.getRenderedRowRange();
      const { start: cs, end: ce } = colV.getRenderedColumnRange();
      const outline = showOutline.checked;

      spacer.style.blockSize = `${totalHeight}px`;
      spacer.style.inlineSize = `${colV.getTotalWidth()}px`;

      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(ROWS, 'exact', 1)),
      );

      // Determine the "purely visible" range (without overscan) for colouring.
      const visRowStart = Math.max(rs, Math.floor(scroller.scrollTop / ROW_H));
      const visRowEnd = Math.min(re, Math.ceil((scroller.scrollTop + (VIEWPORT_H - ROW_H)) / ROW_H));

      const bodyRows: HTMLElement[] = [];
      for (let r = rs; r < re; r++) {
        const isOverscan = r < visRowStart || r >= visRowEnd;
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(r + 2));
        row.style.cssText = `
          position:absolute;inset-inline-start:0;inset-inline-end:0;
          top:${r * ROW_H}px;block-size:${ROW_H}px;
          background:${outline && isOverscan ? OVERSCAN_COLOR : VISIBLE_COLOR};
        `;
        for (let c = cs; c < ce; c++) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.style.cssText = `
            position:absolute;top:0;
            inset-inline-start:${colV.getColumnOffset(c)}px;
            inline-size:${COL_W}px;block-size:${ROW_H}px;
            font-size:.75rem;padding-inline:4px;
            border-inline-end:1px solid #eee;
            overflow:hidden;white-space:nowrap;
            display:flex;align-items:center;
          `;
          cell.textContent = c === 0 ? `R${r + 1}` : `${r + 1}-${c + 1}`;
          row.append(cell);
        }
        bodyRows.push(row);
      }
      spacer.replaceChildren(...bodyRows);

      readout.value =
        `Rows rendered: ${re - rs} (overscan ${Number(rowSlider.input.value)} × 2 = ${Number(rowSlider.input.value) * 2} extra)`;
    };

    rowV.onRenderedRangeChange(render);
    colV.onRenderedRangeChange(render);

    scroller.addEventListener('scroll', () => {
      rowV.setScrollTop(scroller.scrollTop);
      colV.setScrollLeft(scroller.scrollLeft);
    });

    // ── apply controls ────────────────────────────────────────────────────
    const applyRow = () => {
      const v = Number(rowSlider.input.value);
      warning.textContent = '';
      if (v < 0) {
        warning.textContent = `Dev: overscanRows ${v} clamped to 0`;
      }
      rowV.setOverscanRows(v);
    };
    const applyCol = () => colV.setOverscanColumns(Number(colSlider.input.value));
    const applyMode = () => {
      const mode = modeSelect.value as 'symmetric' | 'directional';
      rowV.setOverscanMode(mode);
      colV.setOverscanMode(mode);
    };

    rowSlider.input.addEventListener('input', applyRow);
    colSlider.input.addEventListener('input', applyCol);
    modeSelect.addEventListener('change', applyMode);
    showOutline.addEventListener('change', render);

    target.append(
      rowSlider.wrap,
      colSlider.wrap,
      modeLabel,
      outlineLabel,
      warning,
      readout,
      wrapper,
    );
    render();
  },
} satisfies Example;
