import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getChild, isFixed, parseLimit } from './units.js';

/** What one pane asks for and how far it may go, in pixels. */
export interface Wish {
  size: number;
  min: number;
  max: number;
  /** Asked for in pixels: it gives way only when nothing else can. */
  isExact: boolean;
}

/** Shares `excess` among these panes by size, as far as each may go. */
function applyExcess(
  sizes: number[],
  wishes: readonly Wish[],
  free: readonly number[],
  excess: number,
): void {
  const total = free.reduce((sum, i) => sum + sizes[i]!, 0);
  for (const i of free) {
    const { min, max } = wishes[i]!;
    const part = total > 0 ? sizes[i]! / total : 1 / free.length;
    sizes[i] = Math.min(max, Math.max(min, sizes[i]! + excess * part));
  }
}

/**
 * The sizes nearest to the ones asked for that stay inside the limits and fill
 * the space. Limits that cannot all be met keep their minimum.
 */
export function computeFit(wishes: readonly Wish[], space: number): number[] {
  const sizes = wishes.map(({ size, min, max }) =>
    Math.min(max, Math.max(min, size)),
  );
  for (let round = 0; round <= 2 * wishes.length; round++) {
    const excess = space - sizes.reduce((a, b) => a + b, 0);
    if (Math.abs(excess) < 0.01) break;
    const movable = wishes
      .map((_, i) => i)
      .filter((i) =>
        excess > 0 ? sizes[i]! < wishes[i]!.max : sizes[i]! > wishes[i]!.min,
      );
    const shared = movable.filter((i) => !wishes[i]!.isExact);
    const free = shared.length ? shared : movable;
    if (!free.length) break;
    applyExcess(sizes, wishes, free, excess);
  }
  return sizes;
}

/** The wish of each pane; fixed and collapsed panes keep their size. */
export function getWishes(
  node: DockNode,
  asked: readonly number[],
  exact: readonly boolean[],
  space: number,
  floor: number,
): Wish[] {
  return asked.map((size, i) => {
    const child = getChild(node, i);
    const held = child.collapsed ? (child.collapsedSize ?? 0) : null;
    if (held !== null || (isFixed(node, i) && exact[i])) {
      const kept = held ?? size;
      return { size: kept, min: kept, max: kept, isExact: true };
    }
    // With nothing laid out a limit in pixels cannot be compared.
    const read = (value: unknown): number | null => {
      const limit = parseLimit(value, space);
      return limit !== null && space <= 1 && limit > 1 ? null : limit;
    };
    return {
      size,
      min: read(child.minSize) ?? floor,
      max: read(child.maxSize) ?? Infinity,
      isExact: exact[i]!,
    };
  });
}
