import {
  labInput,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F13',
  'Reset page on dependency change',
  'resetKey returns the pager to the first page whenever its value changes.',
  'Typing in the search box returns to page 1 and emits war-page-change with reason reset; navigating does not touch resetKey.',
  [
    ['total-items', '300'],
    ['page', '8'],
    ['reset-key', ''],
  ],
  (target, make) => {
    const pager = make();
    const out = labOutput(target);
    pager.addEventListener('war-page-change', (event) => {
      const detail = (event as CustomEvent).detail;
      out.textContent = `page ${detail.page}, reason ${detail.reason ?? 'navigation'}`;
    });
    target.append(pager);
    labInput(target, 'Search', '', (value) => {
      pager.resetKey = value;
    });
  },
);
