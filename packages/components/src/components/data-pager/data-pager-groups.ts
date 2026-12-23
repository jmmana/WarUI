import type { WarDataPager } from './war-data-pager.js';

/** The pagers of each named group, shared by every instance. */
export const groups = new Map<string, Set<WarDataPager>>();
