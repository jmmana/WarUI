import {
  ariaRowCount,
  createColVirtualizer,
  createRowVirtualizer,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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

const ROW_H = 34;
const ROWS = 50_000;
const COLS = 8;
const COL_W = 140;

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
      description:
        'Update overscan at runtime. Triggers onRenderedRangeChange if range changes.',
    },
    {
      kind: 'Method',
      name: 'setOverscanMode',
      description: "Switch between 'symmetric' and 'directional' modes.",
    },
    {
      kind: 'Function',
      name: 'clampOverscan',
      description:
        'Exported helper: clamps to a non-negative integer with optional dev warning.',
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
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(ROWS),
      label: 'Demo grid',
      selection: 'single',
      editable: [],
    });
    const scroller = demo.view.gridElement;
    const warning = demo.output('Overscan warning', '', 'Warning');
    warning.setAttribute('role', 'alert');
    const readout = demo.output('Overscan readout', '', 'Overscan');

    const rowV = createRowVirtualizer({
      rowCount: ROWS,
      rowHeight: ROW_H,
      viewportHeight: scroller.clientHeight || 400,
      overscanRows: 3,
    });
    const colV = createColVirtualizer({
      columns: Array.from({ length: COLS }, () => ({ width: COL_W })),
      viewportWidth: scroller.clientWidth || 500,
      overscanColumns: 1,
    });
    let rowOverscan = 3;
    let outline = true;

    const render = () => {
      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(ROWS, 'exact', 1)),
      );
      const { start, end } = rowV.getRenderedRowRange();
      const { start: cs, end: ce } = colV.getRenderedColumnRange();
      const first = Math.floor(scroller.scrollTop / ROW_H);
      const last = Math.ceil(
        (scroller.scrollTop + (scroller.clientHeight || 400)) / ROW_H,
      );
      readout.value =
        `Rows rendered: ${end - start} (overscan ${rowOverscan} × 2 = ${rowOverscan * 2} extra)` +
        (outline
          ? `, rows ${start + 1}-${end}, visible ${first + 1}-${last}, columns ${cs + 1}-${ce}`
          : '');
    };
    rowV.onRenderedRangeChange(render);
    colV.onRenderedRangeChange(render);
    scroller.addEventListener('scroll', () => {
      rowV.setScrollTop(scroller.scrollTop);
      colV.setScrollLeft(scroller.scrollLeft);
    });

    const slider = (
      label: string,
      min: number,
      max: number,
      value: number,
      apply: (v: number) => void,
    ) => {
      const input = demo.input(
        label,
        {
          type: 'range',
          min: String(min),
          max: String(max),
          value: String(value),
        },
        (text) => apply(Number(text)),
      );
      return input;
    };
    slider('Row overscan', 0, 30, 3, (v) => {
      rowOverscan = v;
      warning.value = v < 0 ? `Dev: overscanRows ${v} clamped to 0` : '';
      rowV.setOverscanRows(v);
      render();
    });
    slider('Column overscan', 0, 10, 1, (v) => colV.setOverscanColumns(v));
    demo.select(
      'Overscan mode',
      [
        ['symmetric', 'symmetric'],
        ['directional', 'directional'],
      ],
      (value) => {
        const mode = value as 'symmetric' | 'directional';
        rowV.setOverscanMode(mode);
        colV.setOverscanMode(mode);
      },
      'symmetric',
    );
    const outlineToggle = demo.toggle(
      'Show overscan outline',
      true,
      (checked) => {
        outline = checked;
        render();
      },
    );
    void outlineToggle;
    render();
  },
} satisfies Example;
