import * as devKit from './virtual-scroller-dev.js';
import { VirtualScrollerScrollState } from './virtual-scroller-scroll-state.js';
import type { PropertyValues } from 'lit';

/** Developer warnings. */
export abstract class VirtualScrollerDevWatch extends VirtualScrollerScrollState {
  protected devWarn(
    code: devKit.WarDevWarningCodeName,
    message: string,
    payload: Record<string, unknown> = {},
    once = false,
  ): void {
    const local = { onDevWarning: this.onDevWarning ?? undefined };
    if (devKit.isDevWarningSilenced(code, local)) return;
    if (once) {
      if (this.devOnce.has(code)) return;
      this.devOnce.add(code);
    }
    const warning = devKit.makeDevWarning(code, message, payload);
    this.send('devwarning', warning);
    devKit.dispatchDevWarning(warning, local);
  }

  protected reportDuplicate(): void {
    if (devKit.isDevWarningSilenced('DUPLICATE_KEY')) return;
    const seen = new Map<unknown, number>();
    for (let i = 0; i < this.keysByIndex.length; i++) {
      const key = this.keysByIndex[i];
      const first = seen.get(key);
      if (first !== undefined) {
        this.devWarn('DUPLICATE_KEY', `duplicate key ${String(key)}`, {
          key,
          indices: [first, i],
        });
        return;
      }
      seen.set(key, i);
    }
  }

  protected watchSize(key: unknown, index: number, slot: number): void {
    const silent =
      devKit.isDevWarningSilenced('UNSTABLE_SIZE') &&
      devKit.isDevWarningSilenced('RESIZE_LOOP');
    if (silent) return;
    const history = this.sizeHistory.get(key) ?? [];
    history.push({ size: slot, at: Date.now() });
    if (history.length > 8) history.shift();
    this.sizeHistory.set(key, history);
    const sizes = history.map((h) => h.size);
    if (devKit.alternations(sizes) >= 4 - 2) {
      this.frozen.set(key, Math.max(...sizes));
      this.measured.set(key, Math.max(...sizes));
      this.axisKey = '';
      this.devWarn('RESIZE_LOOP', `row ${index} keeps changing size`, {
        index,
        key,
        history: history.map((h) => ({ ...h })),
      });
    } else if (
      devKit.changeCount(sizes) >= Math.max(2, this.sizeStabilityThreshold)
    ) {
      this.devWarn('UNSTABLE_SIZE', `row ${index} size is unstable`, {
        index,
        key,
        history: history.map((h) => ({ ...h })),
      });
    }
  }

  protected devWillUpdate(changed: PropertyValues): void {
    if (changed.has('items')) {
      this.frozen.clear();
      this.sizeHistory.clear();
    }
    if (this.deterministic && !this.detDone) {
      this.detDone = true;
      if (this.initialItemSizes && !this.itemSizes)
        this.itemSizes = this.initialItemSizes;
      this.send('warning', { code: 'deterministic-hint' });
    }
  }

  protected devUpdated(changed: PropertyValues): void {
    if (this.perfDestroyed) return;
    if (
      changed.has('items') &&
      !this.getItemKey &&
      this.list?.length &&
      typeof this.list[0] === 'object' &&
      this.list[0] !== null
    )
      this.devWarn(
        'MISSING_KEY',
        'items are objects but getItemKey is not set',
        {},
        true,
      );
    if (changed.has('measurementProvider')) this.applyProvider();
    if (
      this.viewportEl &&
      (changed.has('height') ||
        changed.has('items') ||
        !this.devOnce.has('checked'))
    ) {
      this.devOnce.add('checked');
      clearTimeout(this.devTimer);
      if (
        !devKit.isDevWarningSilenced('ZERO_SIZE_VIEWPORT') ||
        !devKit.isDevWarningSilenced('UNBOUNDED_VIEWPORT')
      )
        this.devTimer = setTimeout(() => this.devLayoutCheck(), 0);
    }
    const next = this.getVisibleRange();
    this.lastRangeDetail = next;
    for (const band of this.shadowRoot?.querySelectorAll<HTMLElement>(
      '.band',
    ) ?? []) {
      const from = Number(band.dataset.from);
      const to = Number(band.dataset.to);
      const top = this.offsetOf(from) - this.scrollOffset;
      band.style.setProperty('top', `${top}px`);
      band.style.setProperty(
        'height',
        `${this.offsetOf(to) - this.offsetOf(from)}px`,
      );
    }
  }

  /** Subscribes to the measurement provider. */
  protected applyProvider(): void {
      this.providerStop?.();
      this.providerStop = null;
      const provider = this.measurementProvider;
      if (provider) {
        this.height = provider.viewportSize;
        const apply = (changes: [number, number][]): void =>
          this.measureBatch(changes);
        this.providerStop = provider.subscribe(apply);
        const range = this.rangeOf();
        const initial: [number, number][] = [];
        for (let i = range.start; i < range.end; i++)
          initial.push([i, provider.getSize(i)]);
        apply(initial);
      }
  }

  protected abstract devLayoutCheck(): void;
}
