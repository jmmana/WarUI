import type { VirtualScrollerSpec } from './virtual-scroller-harness.js';
import { virtualScrollerSpecsA02 } from './virtual-scroller-specs-a02.js';
import { virtualScrollerSpecsA01 } from './virtual-scroller-specs-a01.js';

/** Every planned feature as data, by area. */
export const virtualScrollerSpecs: VirtualScrollerSpec[] = [
  ...virtualScrollerSpecsA01,
  ...virtualScrollerSpecsA02,
];

export function virtualScrollerSpecById(id: string): VirtualScrollerSpec {
  const found = virtualScrollerSpecs.find((spec) => spec.id === id);
  if (!found) throw new Error(`Unknown VirtualScroller feature ${id}`);
  return found;
}
