import type { VirtualScrollerSpec } from './virtual-scroller-harness.js';
import { virtualScrollerSpecsA02 } from './virtual-scroller-specs-a02.js';
import { virtualScrollerSpecsA03 } from './virtual-scroller-specs-a03.js';
import { virtualScrollerSpecsA09 } from './virtual-scroller-specs-a09.js';
import { virtualScrollerSpecsA08 } from './virtual-scroller-specs-a08.js';
import { virtualScrollerSpecsA07 } from './virtual-scroller-specs-a07.js';
import { virtualScrollerSpecsA06 } from './virtual-scroller-specs-a06.js';
import { virtualScrollerSpecsA05 } from './virtual-scroller-specs-a05.js';
import { virtualScrollerSpecsA04 } from './virtual-scroller-specs-a04.js';
import { virtualScrollerSpecsA10 } from './virtual-scroller-specs-a10.js';
import { virtualScrollerSpecsA11 } from './virtual-scroller-specs-a11.js';
import { virtualScrollerSpecsA12 } from './virtual-scroller-specs-a12.js';
import { virtualScrollerSpecsA13 } from './virtual-scroller-specs-a13.js';
import { virtualScrollerSpecsA14 } from './virtual-scroller-specs-a14.js';
import { virtualScrollerSpecsA01 } from './virtual-scroller-specs-a01.js';

/** Every planned feature as data, by area. */
export const virtualScrollerSpecs: VirtualScrollerSpec[] = [
  ...virtualScrollerSpecsA01,
  ...virtualScrollerSpecsA02,
  ...virtualScrollerSpecsA03,
  ...virtualScrollerSpecsA04,
  ...virtualScrollerSpecsA05,
  ...virtualScrollerSpecsA06,
  ...virtualScrollerSpecsA07,
  ...virtualScrollerSpecsA08,
  ...virtualScrollerSpecsA09,
  ...virtualScrollerSpecsA10,
  ...virtualScrollerSpecsA11,
  ...virtualScrollerSpecsA12,
  ...virtualScrollerSpecsA13,
  ...virtualScrollerSpecsA14,
];

export function virtualScrollerSpecById(id: string): VirtualScrollerSpec {
  const found = virtualScrollerSpecs.find((spec) => spec.id === id);
  if (!found) throw new Error(`Unknown VirtualScroller feature ${id}`);
  return found;
}
