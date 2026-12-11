import {
  labButton,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F18',
  'Cursor history stack for backward navigation',
  'A bounded stack of visited cursors lets forward-only APIs go back and return to the start.',
  'Going forward pushes tokens, going back reuses them; beyond maxCursorHistory the oldest are dropped and Back stops at the oldest kept entry.',
  [
    ['page-size', '10'],
    ['max-cursor-history', '3'],
    ['show-info', true],
  ],
  (target, make) => {
    const pager = make();
    const out = labOutput(target);
    pager.hasMore = true;
    pager.dataSource = async ({ page }: { page: number }) => ({
      nextCursor: `token-${page + 1}`,
      hasMore: page < 20,
    });
    const show = () => {
      out.textContent = `page ${pager.page}, stack [${pager.cursorHistory.join(', ')}]`;
    };
    pager.addEventListener('war-cursor-change', show);
    pager.addEventListener('war-page-change', show);
    target.append(pager);
    labButton(target, 'Reset history', () => {
      pager.resetCursorHistory();
      show();
    });
    labButton(target, 'Return to start', () => {
      pager.first();
    });
    show();
  },
);
