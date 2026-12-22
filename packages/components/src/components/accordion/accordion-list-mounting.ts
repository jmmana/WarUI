import { WarAccordionUnits } from './accordion-list-units.js';
import { WarAccordionItem } from './war-accordion-item.js';

/** Content mounting, caching and panel heights. */
export abstract class WarAccordionMounting extends WarAccordionUnits {
  getCachedIds(): string[] {
    return this.getItems()
      .filter(
        (item) =>
          item.isMounted &&
          !this.evicted.has(item.value) &&
          this.isCacheable(item),
      )
      .map((item) => item.value);
  }
  protected isCacheable(item: WarAccordionItem): boolean {
    return (
      this.keepAlive &&
      !this.keepAliveExclude.includes(item.value) &&
      (!this.keepAliveInclude.length ||
        this.keepAliveInclude.includes(item.value))
    );
  }
  evict(value: string): void {
    const item = this.getItemByValue(value);
    if (!item) return;
    this.evicted.add(value);
    if (!item.expanded) {
      item.mount = 'lazy';
      item.purge();
    }
    this.emit('cache-change', { reason: 'manual', ids: this.getCachedIds() });
  }
  clearCache(): void {
    for (const item of this.getItems()) {
      this.evicted.add(item.value);
      if (!item.expanded) {
        item.mount = 'lazy';
        item.purge();
      }
    }
    this.emit('cache-change', { reason: 'manual', ids: [] });
  }
  prefetch(value: string): Promise<void> {
    return this.getItemByValue(value)?.prefetch() ?? Promise.resolve();
  }
  protected handleIntent = (event: Event): void => {
    const path = event.composedPath();
    const item = this.getItems().find((entry) => path.includes(entry));
    if (
      !item ||
      !path.some(
        (node) =>
          node instanceof Element &&
          (node.getAttribute('part') === 'trigger' ||
            node.getAttribute('slot') === 'header'),
      )
    )
      return;
    if (event instanceof FocusEvent || event instanceof MouseEvent) {
      if (
        event.relatedTarget instanceof Node &&
        (item.contains(event.relatedTarget) ||
          item.shadowRoot?.contains(event.relatedTarget))
      )
        return;
    }
    clearTimeout(this.intentTimers.get(item));
    this.intentTimers.delete(item);
    if (event.type === 'pointerout' || event.type === 'focusout') return;
    const kind =
      event.type === 'pointerover'
        ? 'hover'
        : event.type === 'focusin'
          ? 'focus'
          : 'touchstart';
    if (!this.prefetchOn.includes(kind)) return;
    this.intentTimers.set(
      item,
      setTimeout(
        () => {
          this.intentTimers.delete(item);
          void item.prefetch();
        },
        Math.max(0, this.prefetchDelay),
      ),
    );
  };
  protected applyScheduledMounts(): void {
    this.deferCancel?.();
    this.intersection?.disconnect();
    if (this.deferMount === 'none') return;
    const queue = this.getItems().filter((item) => !item.isMounted);
    const step = (): void => {
      if (!this.isConnected || !queue.length) return;
      const mount = (): void => {
        const item = queue.shift();
        if (item?.isConnected) void item.prefetch();
        step();
      };
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(mount, {
          timeout: this.deferMountTimeout,
        });
        this.deferCancel = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(mount, this.deferMountTimeout);
        this.deferCancel = () => clearTimeout(id);
      }
    };
    if (
      this.deferMount === 'visible' &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.intersection = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.intersection?.disconnect();
          step();
        }
      });
      this.intersection.observe(this);
    } else if (this.deferMount === 'delay') {
      const id = setTimeout(step, this.deferMountTimeout);
      this.deferCancel = () => clearTimeout(id);
    } else step();
  }
  /** Queue fresh measurements, at most one read and write per frame. */
  remeasure(value?: string): void {
    for (const item of this.getItems())
      if (item.expanded && (!value || item.value === value))
        this.heights.set(item, undefined);
    this.#applyMeasurements();
  }
  #applyMeasurements(): void {
    if (this.measureFrame || !this.heights.size) return;
    this.measureFrame = requestAnimationFrame(() => {
      this.measureFrame = 0;
      const entry = this.heights.entries().next().value;
      if (!entry) return;
      const [item, measured] = entry;
      this.heights.delete(item);
      if (item.expanded && item.isConnected) {
        const body = item.shadowRoot?.querySelector('.panel-content');
        const height = measured ?? body?.getBoundingClientRect().height;
        if (height !== undefined) {
          item.style.setProperty(
            '--war-accordion-content-height',
            `${height}px`,
          );
          this.emit('content-resize', { value: item.value, height });
        }
      }
      this.#applyMeasurements();
    });
  }
  protected syncPanelObservers(): void {
    if (!this.resizeObserver && typeof ResizeObserver !== 'undefined')
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const item = this.observed.get(entry.target);
          if (item?.expanded)
            this.heights.set(
              item,
              entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height,
            );
        }
        this.#applyMeasurements();
      });
    for (const [target, item] of this.observed) {
      if (
        !item.expanded ||
        !item.isConnected ||
        this.measureStrategy !== 'resize-observer'
      ) {
        this.resizeObserver?.unobserve(target);
        this.observed.delete(target);
      }
    }
    if (this.measureStrategy !== 'resize-observer') return;
    for (const item of this.getItems()) {
      const body = item.shadowRoot?.querySelector('.panel-content');
      if (item.expanded && body && !this.observed.has(body)) {
        this.observed.set(body, item);
        this.resizeObserver?.observe(body);
      }
    }
  }
  protected syncMotion(): void {
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.style.removeProperty(name);
      else this.style.setProperty(name, value);
    };
    set(
      '--war-accordion-duration',
      `${this.collapseDuration ?? this.duration}ms`,
    );
    set('--war-accordion-expand-duration', `${this.duration}ms`);
    set('--war-accordion-easing', this.easing);
    set('--war-accordion-closed-opacity', this.fade ? '0' : undefined);
  }
}
