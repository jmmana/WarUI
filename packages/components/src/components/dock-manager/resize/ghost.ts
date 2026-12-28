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
  const { index } = resize;
  const moved = sizes
    .slice(0, index + 1)
    .reduce((sum, size, i) => sum + size - (resize.before[i] ?? 0), 0);
  const offset = delta ? moved * Math.sign(visualDelta / delta) : 0;
  const axis = sash.getAttribute('aria-orientation') === 'vertical' ? 'X' : 'Y';
  sash.toggleAttribute('data-ghost', true);
  sash.style.transform = `translate${axis}(${offset}px)`;
  emitStart(host, resize);
  const node = structuredClone(resize.node);
  applyPixels(node, sizes);
  resize.preview = { pixels: sizes, units: getUnits(node) };
  emitResize(host, 'war-resize', resize);
}

/** Puts the splitter back where the layout has it. */
export function handleGhostEnd(resize: Resize, sash: HTMLElement): void {
  delete resize.preview;
  sash.removeAttribute('data-ghost');
  sash.style.transform = '';
}
