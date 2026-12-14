import {
  labButton,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F03',
  'Zero-based vs one-based page indexing',
  'indexBase selects whether page values in events and goToIndex start at 0 or 1; labels stay 1-based.',
  'With indexBase=0 the first page emits 0 and the last emits 4 while the labels read 1 to 5.',
  [
    ['total-items', '50'],
    ['page-size', '10'],
    ['index-base', '0'],
  ],
  (target, make) => {
    const pager = make();
    const log = labOutput(target);
    const show = (note = '') => {
      log.textContent = `indexBase=${pager.indexBase}, page value=${pager.pageIndex}${note}`;
    };
    pager.addEventListener('war-page-change', (event) => {
      show(`, emitted ${(event as CustomEvent).detail.index}`);
    });
    target.append(pager);
    labButton(target, 'Use base 0', () => {
      pager.indexBase = 0;
      show();
    });
    labButton(target, 'Use base 1', () => {
      pager.indexBase = 1;
      show();
    });
    labButton(target, 'goToIndex(last)', () => {
      pager.goToIndex(pager.toIndex(pager.pageCount));
    });
    show();
  },
);
