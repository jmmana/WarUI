import { createMultiRangeSelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const ranges = createMultiRangeSelection(grid, {
  rangeSelection: { multiple: true, maxRanges: 5 },
  onRangeWarning: (w) => console.warn('dropped oldest range', w.dropped),
  onAnnounce: (text) => (status.textContent = text),
});
gridElement.addEventListener('pointerdown', (e) => ranges.pointerDown(cell, e));
gridElement.addEventListener('keydown', (e) => ranges.handleKey(e) && e.preventDefault());`;

export default {
  featureId: 'GRID-A12-F03',
  title: 'Multiple ranges',
  description:
    'Ctrl/Cmd+click or drag adds further ranges. Shift+F8 toggles an add-to-selection mode.',
  expectedBehavior:
    'Ctrl+drag adds a range and keeps the others. Overlaps show a darker tint. Ctrl+click on a selected cell starts a new range. Shift+F8 toggles add mode.',
  controls: [
    {
      name: 'multiple',
      label: 'rangeSelection.multiple',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'maxRanges',
      label: 'rangeSelection.maxRanges',
      type: 'number',
      default: 5,
      min: 1,
      max: 20,
    },
    {
      name: 'overlap',
      label: 'Overlap highlighting',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'rangeSelection.multiple',
      description: 'Allows several disjoint ranges.',
    },
    {
      kind: 'Option',
      name: 'rangeSelection.maxRanges',
      description: 'Drops the oldest range beyond the limit.',
    },
    {
      kind: 'Method',
      name: 'getSelectedRanges',
      description: 'Ranges in creation order.',
    },
    {
      kind: 'Method',
      name: 'addRange',
      description: 'Adds a range programmatically.',
    },
    {
      kind: 'Event',
      name: 'selection:rangeChange',
      description: 'Fires when the ranges change.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const grid = createPeopleGrid(60);
    const demo = mountGridDemo(target, { grid, height: 320 });
    const modeStat = demo.stat('Add mode', 'Off');
    const countStat = demo.stat('Ranges', '0');
    const announcement = demo.output(
      'Range announcement',
      'No ranges selected',
      'Selection',
    );
    const warnings = demo.output('Range warnings', 'No warnings', 'Warnings');
    const maxRanges = Math.max(1, Math.floor(Number(values.maxRanges)) || 5);
    const root = demo.root;
    const paint = () => {
      const gridEl = root.querySelector('[role=grid]');
      if (!gridEl) return;
      for (const cell of gridEl.querySelectorAll<HTMLElement>(
        '[role=gridcell]',
      )) {
        const row = cell.closest('[role=row]');
        const r = Number(row?.getAttribute('aria-rowindex')) - 2;
        const c = Number(cell.getAttribute('aria-colindex')) - 1;
        const n = r >= 0 && c >= 0 ? ranges.getOverlapCount(r, c) : 0;
        cell.dataset.rangeCount = String(n);
        cell.style.background =
          n === 0
            ? ''
            : n > 1 && values.overlap === true
              ? 'rgba(37,99,235,.55)'
              : 'rgba(59,130,246,.25)';
      }
    };
    const ranges = createMultiRangeSelection(grid, {
      rangeSelection: { multiple: values.multiple === true, maxRanges },
      platform: 'other',
      onRangeChange: (e) => {
        countStat.set(String(e.ranges.length));
        paint();
      },
      onAnnounce: (text) => {
        announcement.value = text;
      },
      onAddModeChange: (on) => modeStat.set(on ? 'On' : 'Off'),
      onRangeWarning: (w) => {
        warnings.value = `Dropped the oldest range (limit ${w.maxRanges})`;
      },
    });
    const position = (event: Event) => {
      const el = (event.target as Element | null)?.closest('[role=gridcell]');
      if (!el) return undefined;
      const r =
        Number(el.closest('[role=row]')?.getAttribute('aria-rowindex')) - 2;
      const c = Number(el.getAttribute('aria-colindex')) - 1;
      return r >= 0 && c >= 0 ? { rowIndex: r, columnIndex: c } : undefined;
    };
    const gridEl = root.querySelector('[role=grid]');
    gridEl?.addEventListener('pointerdown', (event) => {
      const cell = position(event);
      const e = event as PointerEvent;
      if (cell) ranges.pointerDown(cell, { ctrlKey: e.ctrlKey || e.metaKey });
    });
    gridEl?.addEventListener('pointermove', (event) => {
      const cell = position(event);
      if (cell) ranges.pointerMove(cell);
    });
    gridEl?.addEventListener('keydown', (event) => {
      if (ranges.handleKey(event as KeyboardEvent)) event.preventDefault();
    });
    target.ownerDocument.addEventListener('pointerup', () =>
      ranges.pointerUp(),
    );
    if (gridEl)
      new MutationObserver(paint).observe(gridEl, {
        childList: true,
        subtree: true,
      });
    ranges.addRange({
      startRow: 0,
      endRow: 3,
      startColumn: 1,
      endColumn: 1,
    });
    demo.button('Clear ranges', () => ranges.clearRangeSelection());
  },
} satisfies Example;
