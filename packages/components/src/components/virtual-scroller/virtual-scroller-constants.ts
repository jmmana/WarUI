import { virtualScrollerMemoryStore } from './virtual-scroller-scroll.js';

export interface ScrollTarget {
  index: number;
  offset: number;
  cross?: number;
  physical?: boolean;
  /** A pixel target: nothing to correct afterwards. */
  fixed?: boolean;
}

export const defaultStore = virtualScrollerMemoryStore(50);
let nextId = 0;
export function getNextVirtualScrollerId(): number { return ++nextId; }

