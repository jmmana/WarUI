/**
 * Pager, load more, cursor and two-way scrolling, server pages, their loading
 * and error states, scroll to a key and scroll restoration: loaded with
 * `paging` or `scrollRestoration`, or with the first call that needs it.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { renderPager } from '../paging.js';
import { applyPagedSource } from '../paged-source.js';
import { syncPaging } from '../pagingremote.js';
import { loadMore } from '../pagingmore.js';
import { syncCursor } from '../pagingcursor.js';
import { syncBidi } from '../pagingbidi.js';
import { prefetchPages, syncPrefetch } from '../pagingprefetch.js';
import { renderStates } from '../pagingstates.js';
import { syncPagingState } from '../pagingstate.js';
import { scrollToItemKey } from '../scrolltokey.js';
import { syncScrollRestore } from '../scrollrestore.js';
import { scrollToIndexAligned } from '../virtualoffsets.js';

/** One value of every module of the feature. */
export const pagingParts: readonly unknown[] = [
  renderPager,
  syncPaging,
  loadMore,
  syncCursor,
  syncBidi,
  prefetchPages,
  syncPrefetch,
  renderStates,
  syncPagingState,
  scrollToItemKey,
  syncScrollRestore,
  scrollToIndexAligned,
  applyPagedSource,
];
