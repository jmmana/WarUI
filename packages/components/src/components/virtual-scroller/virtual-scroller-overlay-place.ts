import { VirtualScrollerListKeys } from './virtual-scroller-list-keys.js';
import type { PropertyValues } from 'lit';

/** Places drag, swipe and pull overlays. */
export abstract class VirtualScrollerOverlayPlace extends VirtualScrollerListKeys {
  protected placeInteraction(changed: PropertyValues): void {
    this.applyDragStyles();
    if (
      changed.has('items') ||
      changed.has('groupBy') ||
      changed.has('getItemKey')
    )
      this.missing();
    if (this.swipeOpen !== undefined) {
      const at = this.getIndexForKey(this.swipeOpen);
      const range = this.rangeOf();
      if (at < range.start || at >= range.end) this.swipeOpen = undefined;
    }
    if (this.activeDescendantHost) {
      const id = this.getActiveDescendantId();
      if (id)
        this.activeDescendantHost.setAttribute('aria-activedescendant', id);
      else this.activeDescendantHost.removeAttribute('aria-activedescendant');
    }
    if (
      this.focusModel === 'roving' &&
      this.focusInside &&
      this.focusKey !== undefined &&
      !this.activeInside()
    ) {
      this.parking = true;
      this.viewportEl?.setAttribute('data-parked', '');
      this.viewportEl?.focus({ preventScroll: true });
      this.parking = false;
    } else if (this.activeInside() !== this.viewportEl)
      this.viewportEl?.removeAttribute('data-parked');
  }

  /** Positions the drag preview, drop line, swipe and pull offsets. */
  protected applyDragStyles(): void {
    const root = this.renderRoot as ShadowRoot;
    const d = this.drag;
    const preview = root.querySelector<HTMLElement>('.dragpreview');
    if (preview && d) {
      preview.style.setProperty('left', `${d.x + 12}px`);
      preview.style.setProperty('top', `${d.y + 12}px`);
    }
    const line = root.querySelector<HTMLElement>('.dropline');
    if (line && d && d.to >= 0)
      line.style.setProperty(
        'top',
        `${d.to >= this.totalItems ? this.getTotalSize() : this.offsetOf(d.to)}px`,
      );
    for (const node of root.querySelectorAll<HTMLElement>(
      '.item[data-swipe]',
    )) {
      const at = Number(node.dataset.index);
      node.style.setProperty(
        '--war-vs-swipe',
        `${this.swipe && this.swipe.index === at ? this.swipe.dx : this.swipeOpenOffset(at)}px`,
      );
    }
    root
      .querySelector<HTMLElement>('.refresh')
      ?.style.setProperty(
        '--war-vs-pull',
        `${Math.min(this.pullState?.dy ?? 0, this.pullThreshold * 1.5)}px`,
      );
  }

  /** The element inside the shadow root that has focus, if any. */
  protected activeInside(): Element | null {
    try {
      return (this.renderRoot as ShadowRoot).activeElement;
    } catch {
      return null;
    }
  }

  protected swipeOpenOffset(index: number): number {
    if (this.swipeOpen === undefined || this.keyOf(index) !== this.swipeOpen)
      return 0;
    return -this.swipeThreshold;
  }

  protected layoutKey(): string {
    return `${this.layout}-${this.orientation}`;
  }

  protected abstract missing(): void;
  abstract getActiveDescendantId(): string | undefined;
}
