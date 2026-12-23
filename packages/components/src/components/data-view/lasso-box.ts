/** The rectangle drawn while a rubber-band drag is running. */
import type { LassoRect } from './lasso-geometry.js';

/** Creates the rectangle inside `root`; it is decoration and takes no pointer. */
export function createLassoBox(root: ParentNode): HTMLElement {
  const box = document.createElement('div');
  box.setAttribute('part', 'lasso');
  box.setAttribute('aria-hidden', 'true');
  root.append(box);
  return box;
}

/** Applies a rectangle in content coordinates, `origin` being where they start on screen. */
export function applyLassoBox(
  box: HTMLElement,
  rect: LassoRect,
  origin: { x: number; y: number },
): void {
  box.style.cssText = `position:fixed;pointer-events:none;z-index:1000;left:${rect.left + origin.x}px;top:${rect.top + origin.y}px;width:${rect.right - rect.left}px;height:${rect.bottom - rect.top}px;border:1px solid var(--war-color-primary,Highlight);background:color-mix(in srgb,var(--war-color-primary,Highlight) 20%,transparent)`;
}
