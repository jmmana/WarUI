import { getWatch } from './anchor-scroll-watch.js';
import { nestAnchorHeadings, type WarAnchorItem, type WarAnchorEntry, flattenAnchorItems, queryDeep } from './anchor-model.js';
import { WarAnchorLink } from './war-anchor-link.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseState } from './anchor-base-state.js';

/** Observers, scroll watching, item discovery and entries of the anchor. */
export abstract class AnchorBaseDiscovery extends AnchorBaseState {
  /** Returns the window of the owner document. @exception default-path */
  private get view(): Window | null {
    return this.ownerDocument.defaultView;
  }

  /** Applies the value property and resets the item watchers. @exception default-path */
  private applyValue(): void {
    const host = getAnchorHost(this);
    host.unwatch?.();
    host.mutations?.disconnect();
    host.waiting?.disconnect();
    host.resizer?.disconnect();
    clearTimeout(host.timer);
    clearTimeout(host.lockTimer);
    this.view?.cancelAnimationFrame?.(host.frame);
  }

  /** Removes the element and everything it listens to. @exception sync-public-contract */
  destroy(): void {
    this.remove();
  }

  /** The scrolling element, or `null` for the page. @exception default-path */
  private get scroller(): HTMLElement | null {
    const host = getAnchorHost(this);
    const wanted = host.container;
    if (!wanted) return null;
    if (typeof wanted !== 'string') return wanted;
    const root = this.getRootNode() as Document | ShadowRoot;
    return (
      root.querySelector<HTMLElement>(wanted) ??
      this.ownerDocument.querySelector<HTMLElement>(wanted)
    );
  }

  /** Attaches the scroll container and starts the scroll watchers. @exception default-path */
  private applyAttach(): void {
    const host = getAnchorHost(this);
    this.applyValue();
    const scroller = this.scroller;
    host.unwatch = getWatch(scroller ?? this.ownerDocument, () => this.applySchedule());
    if (
      (host.observeMutations || host.autoDiscover) &&
      typeof MutationObserver !== 'undefined'
    ) {
      host.mutations = new MutationObserver(() => this.refresh());
      host.mutations.observe(scroller ?? this.ownerDocument.body, {
        childList: true,
        subtree: true,
      });
    }
    if (host.collapseBelow && typeof ResizeObserver !== 'undefined') {
      host.resizer = new ResizeObserver(([entry]) => {
        host.isNarrow = !!entry && entry.contentRect.width < host.collapseBelow;
      });
      host.resizer.observe(this);
    }
  }

  /** Rebuilds the list from its source and measures again. @exception sync-public-contract */
  refresh(): void {
    const host = getAnchorHost(this);
    if (host.autoDiscover) this.applyDiscover();
    this.requestUpdate();
    void this.updateComplete.then(() => host.measure());
  }

  /** Rediscovers the items for the `willUpdate` lifecycle callback and the public `refresh()` method. @exception sync-public-contract */
  private applyDiscover(): void {
    const host = getAnchorHost(this);
    const root = this.scroller ?? this.ownerDocument.body;
    const headings = [...root.querySelectorAll<HTMLElement>(host.selector)]
      .filter((heading) => !this.contains(heading))
      .map((heading, index) => {
        const label =
          heading.dataset['anchorLabel'] ?? heading.textContent?.trim() ?? '';
        heading.id ||= `${
          label
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-|-$/g, '') || 'section'
        }-${index + 1}`;
        return {
          id: heading.id,
          label,
          level: Number(/^H(\d)$/.exec(heading.tagName)?.[1] ?? 1),
        };
      });
    const next = nestAnchorHeadings(headings);
    if (JSON.stringify(next) !== JSON.stringify(host.discovered))
      host.discovered = next;
  }

  /** Returns the items from the loader, the adapter or the items property. @exception default-path */
  private getSource(): readonly WarAnchorItem[] {
    const host = getAnchorHost(this);
    if (host.loadItems) return host.loaded ?? [];
    if (host.adapter && host.rawItems) return host.rawItems.map(host.adapter);
    if (host.items) return host.items;
    if (host.autoDiscover) return host.discovered ?? [];
    return [...this.children]
      .filter((child): child is WarAnchorLink => child instanceof WarAnchorLink)
      .map((child) => ({
        id: child.href.replace(/^.*#/, '') || child.href,
        href: child.href,
        label: child.label || child.textContent?.trim() || child.href,
        icon: child.icon,
        badge: child.badge,
        disabled: child.disabled,
      }));
  }

  /** Returns the visible entries in order. @exception default-path */
  entries(): WarAnchorEntry[] {
    const host = getAnchorHost(this);
    let items = this.getSource();
    if (host.sortLabels) {
      const collator = new Intl.Collator(host.locale);
      items = [...items].sort((a, b) => collator.compare(a.label, b.label));
    }
    return flattenAnchorItems(items);
  }

  /** The section element of an entry. @exception sync-public-contract */
  targetOf(id: string): HTMLElement | null {
    const host = getAnchorHost(this);
    const item = this.entries().find((entry) => entry.item.id === id)?.item;
    const href = item?.href ?? `#${id}`;
    const selector =
      item?.target ??
      (href.startsWith('#') ? `[id="${CSS.escape(href.slice(1))}"]` : '');
    if (!selector) return null;
    let found: Element[] = [];
    try {
      found = queryDeep(this.scroller ?? this.ownerDocument, selector);
      if (!found.length && this.scroller)
        found = queryDeep(this.ownerDocument, selector);
    } catch {
      return null;
    }
    return (
      ((host.duplicatePolicy === 'last' ? found.at(-1) : found[0]) as
        HTMLElement | undefined) ?? null
    );
  }

  /** Returns the height of the fixed header that covers the top of the page. @exception default-path */
  private get fixedOffset(): number {
    const host = getAnchorHost(this);
    const header = host.offsetFrom
      ? this.ownerDocument.querySelector<HTMLElement>(host.offsetFrom)
      : null;
    return header?.getBoundingClientRect().height ?? 0;
  }

  /** Schedules a measure pass for the `updated` lifecycle callback. @exception sync-public-contract */
  private applySchedule(): void {
    const host = getAnchorHost(this);
    if (host.timer) return;
    host.timer = setTimeout(() => {
      host.timer = undefined;
      host.measure();
    }, host.throttle);
  }
}
