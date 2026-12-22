/** `animated`: cells glide from their previous position to the new one. */
import type { GridSystemHost } from '../grid-system-host.js';

/** Animates each cell from its previous position to the new one. */
export function handleFlip(element: HTMLElement, host: GridSystemHost): void {
  const { motion } = element as unknown as { motion: string };
  if (!host.animated || motion === 'reduce') return;
  if (
    motion === 'auto' &&
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
    return;
  for (const cell of host.cells()) {
    const before = host.rects.get(cell);
    if (!before || cell.hidden || typeof cell.animate !== 'function') continue;
    const after = cell.getBoundingClientRect();
    const dx = before.left - after.left;
    const dy = before.top - after.top;
    if (!dx && !dy) continue;
    cell.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 250, easing: 'ease-out' },
    );
  }
}
