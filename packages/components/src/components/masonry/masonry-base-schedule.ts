import { getMasonryHost } from './masonry-host.js';
import { MasonryBasePack } from './masonry-base-pack.js';

/** Scheduling, sorting and sequence of the masonry layout. */
export abstract class MasonryBaseSchedule extends MasonryBasePack {
  /** Schedule, run by the default mount. @exception default-path */
  private schedule(): void {
    const host = getMasonryHost(this);
    if (host.frame || !this.isConnected) return;
    if (
      typeof requestAnimationFrame === 'undefined' &&
      host.scheduler === 'frame'
    )
      return;
    if (host.scheduler === 'microtask') {
      host.frame = -1;
      queueMicrotask(() => {
        if (host.frame === -1) {
          host.frame = 0;
          host.go();
        }
      });
      return;
    }
    if (
      host.scheduler === 'idle' &&
      typeof requestIdleCallback === 'function'
    ) {
      host.frame = -1;
      requestIdleCallback(
        () => {
          if (host.frame === -1) {
            host.frame = 0;
            host.go();
          }
        },
        { timeout: 200 },
      );
      return;
    }
    host.frame = requestAnimationFrame(() => {
      host.frame = 0;
      host.go();
    });
  }


  private get reduced(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }


  private compare(a: HTMLElement, b: HTMLElement): number {
    const host = getMasonryHost(this);
    const by = host.sortBy;
    const collator = new Intl.Collator(this.language, { numeric: true });
    const read = (element: HTMLElement): string => {
      if (by === 'title') return element.textContent?.trim() ?? '';
      if (by === 'height')
        return String(host.heights.get(element) ?? 0).padStart(8, '0');
      const data = host.payload.get(element);
      const value = data?.[by];
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : (element.dataset[by] ?? '');
    };
    const result = collator.compare(read(a), read(b));
    return host.sortDirection === 'desc' ? -result : result;
  }


  private passes(element: HTMLElement, index: number): boolean {
    const host = getMasonryHost(this);
    if (host.filterPredicate && !host.filterPredicate(element, index))
      return false;
    const filter = host.filter.trim();
    if (!filter || filter === '*') return true;
    const data = host.payload.get(element);
    const group = data?.group ?? element.dataset.group ?? '';
    if (!/[.#\[:>]/.test(filter))
      return filter
        .split(',')
        .map((part) => part.trim())
        .includes(String(group));
    try {
      return element.matches(filter);
    } catch {
      return true;
    }
  }


  /** Items that take part in the layout, in packing order. @exception default-path */
  private sequence(): HTMLElement[] {
    const host = getMasonryHost(this);
    const all = host.everyItem();
    let list = all.filter((element, index) => this.passes(element, index));
    if (
      host.collapseBelow > 0 &&
      host.overflowMode === 'hide' &&
      host.lastWidth > 0 &&
      host.lastWidth < host.collapseBelow
    )
      list = list.filter(
        (element) =>
          Number(
            host.payload.get(element)?.priority ??
              element.dataset.priority ??
              1,
          ) <= 1,
      );
    for (const element of all) element.hidden = !list.includes(element);
    // Explicit `order` places items first, like CSS order.
    const orderOf = (element: HTMLElement) =>
      Number(host.payload.get(element)?.order ?? element.dataset.order ?? 0);
    list = [...list].sort((a, b) => orderOf(a) - orderOf(b));
    if (host.sortBy) list = [...list].sort((a, b) => this.compare(a, b));
    return list;
  }


  /** Effective gap, run by the default mount. @exception default-path */
  private effectiveGap(width: number): { column: number; row: number } {
    const host = getMasonryHost(this);
    const scale =
      this.density === 'compact' ? 0.5 : this.density === 'spacious' ? 1.5 : 1;
    let base = host.gap;
    if (host.fluidGap)
      base = Math.min(host.gapMax, Math.max(host.gapMin, width * 0.02));
    base *= scale;
    const read = (value: string) =>
      value === '' || Number.isNaN(Number(value))
        ? base
        : Number(value) * scale;
    return { column: read(host.columnGap), row: read(host.rowGap) };
  }
}
