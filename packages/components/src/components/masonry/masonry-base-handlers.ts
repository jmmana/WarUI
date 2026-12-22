import type { PropertyValues } from 'lit';
import { LAYOUT_PROPERTIES } from './masonry-layout-properties.js';
import { groups } from './masonry-groups.js';
import { getMasonryHost, type MasonryHost } from './masonry-host.js';
import { MasonryBaseState } from './masonry-base-state.js';

/** Composition, print, window, scroll and peer handling of the masonry. */
export abstract class MasonryBaseHandlers extends MasonryBaseState {
  // ------------------------------------------------- environment handlers

  /** On compose, run by the default mount. @exception default-path */
  private readonly onCompose = (event: Event): void => {
    const host = getMasonryHost(this);
    host.composing = event.type === 'compositionstart';
    if (!host.composing && host.deferred) {
      host.deferred = false;
      host.schedule();
    }
  };

  private readonly onPrint = (event: Event): void => {
    const host = getMasonryHost(this);
    const on = event.type === 'beforeprint';
    host.printing = on;
    if (host.printTokens)
      for (const [name, value] of Object.entries(host.printTokens)) {
        const key = name.startsWith('--') ? name : `--war-masonry-${name}`;
        if (on) {
          host.printSaved.set(key, this.style.getPropertyValue(key));
          this.style.setProperty(key, value);
        } else {
          const before = host.printSaved.get(key) ?? '';
          if (before) this.style.setProperty(key, before);
          else this.style.removeProperty(key);
        }
      }
    if (!on) host.printSaved.clear();
    host.layout();
  };

  private readonly onWindow = (): void => {
    const host = getMasonryHost(this);
    if (
      host.breakpointSource === 'viewport' ||
      host.useVisualViewport ||
      host.snapToPixels
    )
      host.schedule();
  };

  private readonly onScroll = (): void => {
    const host = getMasonryHost(this);
    if (!host.virtual || host.scrollFrame) return;
    if (typeof requestAnimationFrame === 'undefined') return;
    host.scrollFrame = requestAnimationFrame(() => {
      host.scrollFrame = 0;
      host.applyWindow(host.lastSequence);
    });
  };

  /** Join, run by the default mount. @exception default-path */
  private join(): void {
    const host = getMasonryHost(this);
    if (!host.animationGroup) return;
    const set = groups.get(host.animationGroup) ?? new Set<MasonryHost>();
    set.add(host);
    groups.set(host.animationGroup, set);
  }

  /** Leave, run by the default mount. @exception default-path */
  private leave(): void {
    const host = getMasonryHost(this);
    for (const [name, set] of groups) {
      set.delete(host);
      if (!set.size) groups.delete(name);
    }
  }

  private peers(): MasonryHost[] {
    const host = getMasonryHost(this);
    const out = [...(groups.get(host.animationGroup) ?? [])];
    if (host.syncWith) out.push(getMasonryHost(host.syncWith));
    return out.filter((peer) => peer !== host);
  }

  /** Create size observer, run by the default mount. @exception default-path */
  private createSizeObserver(): void {
    const host = getMasonryHost(this);
    if (typeof ResizeObserver !== 'undefined') {
      host.sizes = new ResizeObserver((entries) => {
        let changed = false;
        for (const entry of entries) {
          if (entry.target === this) changed = true;
          else if (host.observeResize) {
            const element = entry.target as HTMLElement;
            const next = Math.round(
              host.orientation === 'horizontal'
                ? element.offsetWidth
                : element.offsetHeight,
            );
            const before = host.heights.get(element);
            if (before !== undefined && before !== next) {
              this.send('item-resize', {
                key: host.keyOf(element),
                size: next,
              });
              changed = true;
            }
          }
        }
        if (changed) host.schedule();
      });
      host.sizes.observe(this);
    }
  }

  /** Create mutation observer, run by the default mount. @exception default-path */
  private createMutationObserver(): void {
    const host = getMasonryHost(this);
    if (typeof MutationObserver !== 'undefined') {
      host.mutations = new MutationObserver(() => {
        host.watch();
        host.schedule();
      });
      host.mutations.observe(this, {
        childList: true,
        attributes: true,
        subtree: false,
        attributeFilter: [
          'data-span',
          'data-column',
          'data-order',
          'data-group',
          'data-aspect-ratio',
          'hidden',
        ],
      });
    }
  }

  /** Create visibility observer, run by the default mount. @exception default-path */
  private createVisibilityObserver(): void {
    const host = getMasonryHost(this);
    if (typeof IntersectionObserver !== 'undefined') {
      host.visibility = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const element = entry.target as HTMLElement;
            const key = host.keyOf(element);
            if (entry.isIntersecting && !host.shown.has(element)) {
              host.shown.add(element);
              this.send('item-visible', { key });
            } else if (!entry.isIntersecting && host.shown.delete(element))
              this.send('item-hidden', { key });
          }
        },
        { threshold: host.visibilityThreshold },
      );
    }
  }

  /** Has layout change, run by the default mount. @exception default-path */
  private hasLayoutChange(changed: PropertyValues): boolean {
    return [...changed.keys()].some((name) =>
      LAYOUT_PROPERTIES.includes(String(name)),
    );
  }
}
