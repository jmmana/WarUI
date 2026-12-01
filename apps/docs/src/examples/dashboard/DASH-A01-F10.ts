import type { Example } from '../../lib/examples.js';
import {
  baseUnitWidth,
  createFrameScheduler,
  resolveRowHeight,
  spanSize,
  type RowHeightMode,
} from '../../../../../packages/core/src/dashboard/index.js';

const source = `const input = { containerWidth, columns: 12, gapX: 8 };
const rowHeight = resolveRowHeight(
  { rowHeightMode: 'ratio', rowRatio: 1, rowHeight: 80 },
  input,
);
// ratio: baseUnitWidth(input) * rowRatio. fixed: rowHeight.
const frames = createFrameScheduler((width) => apply(width));
new ResizeObserver(() => frames.schedule(frame.clientWidth)).observe(frame);`;

export default {
  featureId: 'DASH-A01-F10',
  title: 'Row height modes: fixed vs proportional',
  description:
    'Choose a fixed pixel row height or one proportional to the column width.',
  expectedBehavior:
    'In ratio mode, rowHeight = columnWidth x rowRatio and is recalculated when the frame is resized (at most once per animation frame). In fixed mode, the row height stays constant during resize.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowHeightMode',
      description: "'fixed' uses rowHeight; 'ratio' uses the column width times rowRatio.",
    },
    {
      kind: 'Option',
      name: 'rowRatio',
      description: 'Row height as a multiple of the base column width. Ignored in fixed mode.',
    },
    {
      kind: 'Option',
      name: 'rowHeight',
      description: 'Pixel row height in fixed mode. Ratio results are clamped to at least 1px.',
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
    const columns = 12;
    const gap = 8;

    const mode = doc.createElement('select');
    mode.setAttribute('aria-label', 'Row height mode');
    for (const value of ['ratio', 'fixed']) {
      const option = doc.createElement('option');
      option.value = value;
      option.textContent = value;
      mode.append(option);
    }
    const slider = (label: string, min: string, max: string, step: string, value: string) => {
      const input = doc.createElement('input');
      input.type = 'range';
      input.min = min;
      input.max = max;
      input.step = step;
      input.value = value;
      input.setAttribute('aria-label', label);
      return input;
    };
    const ratio = slider('Row ratio', '0.25', '3', '0.25', '1');
    const fixed = slider('Fixed row height in pixels', '20', '200', '10', '80');

    const frame = doc.createElement('div');
    frame.style.cssText =
      'resize:horizontal;overflow:auto;width:480px;max-width:100%;min-width:160px;border:1px dashed currentColor;box-sizing:border-box;';
    const grid = doc.createElement('div');
    grid.style.display = 'grid';
    grid.style.gap = `${gap}px`;
    grid.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    for (let index = 1; index <= columns * 2; index++) {
      const cell = doc.createElement('div');
      cell.style.cssText = 'background:#8884;min-width:0;';
      cell.textContent = String(index);
      grid.append(cell);
    }
    frame.append(grid);
    const readout = doc.createElement('output');
    readout.setAttribute('aria-label', 'Resolved cell size');

    const apply = (width: number) => {
      const input = { containerWidth: width, columns, gapX: gap };
      const rowHeight = resolveRowHeight(
        {
          rowHeightMode: mode.value as RowHeightMode,
          rowRatio: Number(ratio.value),
          rowHeight: Number(fixed.value),
        },
        input,
      );
      grid.style.gridAutoRows = `${rowHeight}px`;
      const unit = baseUnitWidth(input);
      readout.value = `Container ${Math.round(width)}px, cell ${spanSize(1, unit, gap).toFixed(1)} x ${spanSize(1, rowHeight, gap).toFixed(1)}px`;
    };
    const frames = createFrameScheduler<number>(apply);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => frames.schedule(frame.clientWidth)).observe(frame);
    }
    for (const control of [mode, ratio, fixed]) {
      control.addEventListener('input', () => apply(frame.clientWidth));
    }
    target.append(mode, ratio, fixed, readout, frame);
    apply(frame.clientWidth || 480);
  },
} satisfies Example;