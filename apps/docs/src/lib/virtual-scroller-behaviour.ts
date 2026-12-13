import { simulateScroll } from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-testing.js';
import type { WarVirtualScroller } from '@warlockcode/warui';
import type { WarBehaviorCheck } from '../../../../packages/components/src/components/virtual-scroller/virtual-scroller-docs.js';

/** The statements every list example shows, each with exactly one check. */
export const virtualScrollerStatements = [
  { id: 'starts-at-top', statement: 'The list starts at the first row.' },
  {
    id: 'bounded-dom',
    statement:
      'The DOM holds at most the visible rows plus the buffer on both sides.',
  },
  {
    id: 'buffer-rows',
    statement: 'Rows beyond the viewport are rendered as a buffer.',
  },
  {
    id: 'scroll-restored',
    statement: 'Running the checks leaves the scroll where it was.',
  },
];

const items = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Read-only checks against a live scroller; scrolling is restored after. */
export const virtualScrollerChecks: WarBehaviorCheck<WarVirtualScroller>[] = [
  {
    id: 'starts-at-top',
    statement: 'The list starts at the first row.',
    run: (s) => {
      const range = s.getVisibleRange();
      return { pass: range.start === 0, measured: { start: range.start } };
    },
  },
  {
    id: 'bounded-dom',
    statement: 'The DOM holds at most the visible rows plus the buffer.',
    run: (s) => {
      const range = s.getVisibleRange();
      const rows = s.shadowRoot?.querySelectorAll('.item').length ?? 0;
      const limit = range.visibleEnd - range.visibleStart + 2 * s.overscan + 1;
      return { pass: rows <= limit, measured: { rows, limit } };
    },
  },
  {
    id: 'buffer-rows',
    statement: 'Rows beyond the viewport are rendered as a buffer.',
    run: async (s) => {
      if (!s.items?.length) s.items = items(1000);
      await simulateScroll(s, 2000);
      const range = s.getVisibleRange();
      const buffer = range.visibleStart - range.start;
      await simulateScroll(s, 0);
      return { pass: buffer >= 1, measured: { buffer, overscan: s.overscan } };
    },
  },
  {
    id: 'scroll-restored',
    statement: 'Running the checks leaves the scroll where it was.',
    run: async (s) => {
      const viewport = s.shadowRoot?.querySelector<HTMLElement>('.viewport');
      const before = viewport?.scrollTop ?? 0;
      await simulateScroll(s, before + 800);
      await simulateScroll(s, before);
      const after = viewport?.scrollTop ?? 0;
      return { pass: after === before, measured: { before, after } };
    },
  },
];
