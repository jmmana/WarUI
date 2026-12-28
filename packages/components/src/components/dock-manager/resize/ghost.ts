import type { WarDockManager } from '../war-dock-manager.js';
import { computeSizes, emitResize, emitStart, type Resize } from './session.js';
import { applyPixels, getUnits } from './units.js';

/**
 * Shows where the splitter would go without resizing the panes, and says so
 * with a `war-resize` whose `isPreview` is true.
 */
export function renderGhost(
  host: WarDockManager,
  resize: Resize,
  sash: HTMLElement,
  delta: number,
  visualDelta: number,
): void {
  const sizes = computeSizes(resize, delta);
  const sign = delta ? Math.sign(visualDelta / delta) : 0;
  const axis = sash.getAttribute('aria-orientation') === 'vertical' ? 'X' : 'Y';
  let moved = 0;
  getSiblings(sash).forEach((other, i) => {
    moved += (sizes[i] ?? 0) - (resize.before[i] ?? 0);
    const isShown = other === sash || Math.abs(moved) >= 0.5;
    other.toggleAttribute('data-ghost', isShown);
    other.style.transform = isShown
      ? `translate${axis}(${moved * sign}px)`
      : '';
  });
  emitStart(host, resize);
  const node = structuredClone(resize.node);
  applyPixels(node, sizes);
  resize.preview = { pixels: sizes, units: getUnits(node) };
  emitResize(host, 'war-resize', resize);
}

/** The splitters of the split of this one, itself included. */
function getSiblings(sash: HTMLElement): HTMLElement[] {
  return Array.from(sash.parentElement?.children ?? []).filter(
    (child): child is HTMLElement => child.classList.contains('sash'),
  );
}

/** Puts the splitters back where the layout has them. */
export function handleGhostEnd(resize: Resize, sash: HTMLElement): void {
  delete resize.preview;
  for (const other of getSiblings(sash)) {
    other.removeAttribute('data-ghost');
    other.style.transform = '';
  }
}
