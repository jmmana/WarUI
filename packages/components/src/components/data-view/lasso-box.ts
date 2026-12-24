/** The rectangle of a running drag, drawn inside the list so it scrolls and scales with it. */
import type { LassoRect } from './lasso-geometry.js';

export interface LassoBox {
  draw(rect: LassoRect): void;
  remove(): void;
}

/** Creates the rectangle in `items`; it is decoration and takes no pointer. */
export function createLassoBox(items: HTMLElement): LassoBox {
  const previous = items.style.cssText;
  // Read before the box exists, so that it can never make the list longer.
  const width = Math.max(items.scrollWidth, items.clientWidth);
  const height = Math.max(items.scrollHeight, items.clientHeight);
  if (getComputedStyle(items).position === 'static')
    items.style.position = 'relative';
  items.style.userSelect = 'none';
  items.style.setProperty('-webkit-user-select', 'none');
  const styled = items.style.cssText;
  const box = document.createElement('div');
  box.setAttribute('part', 'lasso');
  box.setAttribute('aria-hidden', 'true');
  items.append(box);
  const clamp = (value: number, low: number, high: number) =>
    Math.min(Math.max(value, low), high || value);
  return {
    draw(rect) {
      const slack = width - items.clientWidth;
      const left = clamp(rect.left, -slack, width);
      const top = clamp(rect.top, 0, height);
      const right = clamp(rect.right, -slack, width);
      const bottom = clamp(rect.bottom, 0, height);
      box.style.cssText = `position:absolute;box-sizing:border-box;pointer-events:none;z-index:1000;margin:0;left:${left - items.clientLeft}px;top:${top - items.clientTop}px;width:${right - left}px;height:${bottom - top}px;border:1px solid var(--war-color-primary,Highlight);background:color-mix(in srgb,var(--war-color-primary,Highlight) 20%,transparent)`;
    },
    remove() {
      box.remove();
      // A render during the drag may have written its own styles; leave those.
      if (items.style.cssText === styled) items.style.cssText = previous;
      else {
        items.style.removeProperty('user-select');
        items.style.removeProperty('-webkit-user-select');
        items.style.removeProperty('position');
      }
    },
  };
}
