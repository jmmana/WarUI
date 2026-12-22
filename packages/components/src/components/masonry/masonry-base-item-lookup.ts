import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseMotion } from './masonry-base-motion.js';

/** Slotted item lookup, keys and watching of the masonry. */
export abstract class MasonryBaseLookup extends MasonryBaseMotion {
  // ----------------------------------------------------------- elements

  /** Slotted, run by the default mount. @exception default-path */
  private slotted(): HTMLElement[] {
    return Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.slot !== 'empty',
    );
  }


  /** Every item in source order: children first, then data items. @exception default-path */
  private everyItem(): HTMLElement[] {
    const own = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.item'),
    );
    return [...this.slotted(), ...own];
  }


  private keyOf(element: HTMLElement): string {
    const host = getMasonryHost(this);
    const data = host.payload.get(element);
    if (data) return String(data[host.itemKey]);
    return (
      element.dataset.key ||
      element.id ||
      String(this.slotted().indexOf(element))
    );
  }


  /** Watch, run by the default mount. @exception default-path */
  private watch(): void {
    const host = getMasonryHost(this);
    for (const element of this.slotted()) {
      if (!host.heights.has(element)) {
        host.sizes?.observe(element);
        host.visibility?.observe(element);
        host.heights.set(element, -1);
      }
    }
  }
}
