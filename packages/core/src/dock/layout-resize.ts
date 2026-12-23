import { MIN_SIZE } from './layout-normalize.js';

/**
 * Returns the sizes after a keyboard action on the divider between child
 * `dividerIndex` and the next one: Arrow keys move 1% (Shift: 10%), Home and
 * End collapse the first child to the minimum or expand it to the maximum.
 * Unknown keys return an unchanged copy.
 */
export function resizeDividerByKey(
  sizes: readonly number[],
  dividerIndex: number,
  key: string,
  shiftKey = false,
  minSize = MIN_SIZE,
): number[] {
  const a = sizes[dividerIndex];
  const b = sizes[dividerIndex + 1];
  if (a === undefined || b === undefined) return [...sizes];
  const total = a + b;
  const min = Math.min(minSize, total / 2);
  const step = shiftKey ? 0.1 : 0.01;
  let next: number;
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      next = a - step;
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      next = a + step;
      break;
    case 'Home':
      next = min;
      break;
    case 'End':
      next = total - min;
      break;
    default:
      return [...sizes];
  }
  next = Math.min(Math.max(next, min), total - min);
  const out = [...sizes];
  out[dividerIndex] = next;
  out[dividerIndex + 1] = total - next;
  return out;
}
