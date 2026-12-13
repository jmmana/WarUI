import {
  labInput,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A12-F05',
  'BigInt numeric mode for totals beyond 2^53',
  'numericMode=bigint keeps totals, pages and ranges exact beyond Number.MAX_SAFE_INTEGER.',
  'The range and last page stay exact; number mode shows a precision warning instead of wrong digits.',
  [['numeric-mode', 'bigint']],
  (target, make) => {
    const pager = make();
    pager.bigTotal = 100000000000000000000n;
    pager.bigPageSize = 50n;
    pager.bigPage = 1n;
    const out = labOutput(target);
    const show = () => {
      const range = pager.getBigRange();
      const items = pager.getBigPageItems().map((n: bigint | null) => n ?? '…');
      out.textContent = `page ${range.page} of ${range.pageCount}, items ${range.from}–${range.to}, [${items.join(' ')}]${pager.precisionWarning ? `, ${pager.precisionWarning}` : ''}`;
    };
    pager.addEventListener('war-big-page-change', show);
    target.append(pager);
    labInput(target, 'Jump to page', '1', (value) => {
      try {
        pager.goToBig(value);
        show();
      } catch {
        out.textContent = 'Digits only.';
      }
    });
    show();
  },
);
