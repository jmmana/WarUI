import type { WarRangeSlider } from './war-range-slider.js';
import type { WarRangeSliderSource, WarRangeSliderChangeDetail } from './range-slider-types.js';
import { moveThumb, parseRangeValue, type WarRangeSliderValue } from './range-slider-model.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseValidation } from './range-slider-base-validation.js';

/** Moving, committing, announcing, sharing and persisting thumb values of the range slider. */
export abstract class WarRangeSliderBaseChanges extends WarRangeSliderBaseValidation {
  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }
  private send<T>(name: string, detail: T, cancelable = false): boolean {
    this.eventLog.push({ type: `war-${name}`, at: this.now(), detail });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }
  private fail(error: unknown): void {
    const host = getRangeSliderHost(this);
    const message = error instanceof Error ? error.message : String(error);
    if (host.thrown === message) return;
    host.thrown = message;
    queueMicrotask(() => {
      this.send('error', { message });
      this.requestUpdate();
    });
  }
  /** Clears an error state and renders again. */
  retry(): void {
    const host = getRangeSliderHost(this);
    host.thrown = '';
    if (this.loadBounds) void host.load();
    this.requestUpdate();
  }
  private later(key: string, run: () => void, ms: number): void {
    const host = getRangeSliderHost(this);
    clearTimeout(host.timers.get(key));
    host.timers.set(
      key,
      setTimeout(() => {
        host.timers.delete(key);
        run();
      }, ms),
    );
  }
  // ---- changes -------------------------------------------------------------

  private detail(
    index: number,
    source: WarRangeSliderSource,
  ): WarRangeSliderChangeDetail {
    const host = getRangeSliderHost(this);
    return {
      value: host.externalOf(host.points),
      raw: [...host.points],
      index,
      source,
      programmatic: source === 'api' || source === 'sync',
    };
  }
  private setPoints(points: number[]): boolean {
    const host = getRangeSliderHost(this);
    if (points.join() === host.points.join()) return false;
    host.points = points;
    host.selfUpdate = true;
    this.value = host.externalOf(points);
    this.requestUpdate();
    return true;
  }
  private move(
    index: number,
    target: number,
    source: WarRangeSliderSource,
  ): void {
    const host = getRangeSliderHost(this);
    const next = moveThumb(host.points, index, target, host.rules);
    host.active = next.index;
    if (next.limit)
      this.send('clamp', { limit: next.limit, index: next.index });
    if (next.limit === 'gap' || next.limit === 'span') {
      const unit = this.type === 'date' ? 86_400_000 : 1;
      this.speak(
        next.limit === 'gap'
          ? host.text('rangeSliderGap', { gap: host.rules.minGap / unit })
          : host.text('rangeSliderSpan', {
              span: (host.rules.maxSpan ?? 0) / unit,
            }),
        'normal',
      );
    }
    if (!this.setPoints(next.points)) return;
    host.dismissed = false;
    this.send('input', this.detail(next.index, source));
    if (this.commitOn === 'change' && !host.dragging) return;
    if (this.commitOn === 'change') this.commit(source);
  }
  private commit(source: WarRangeSliderSource): void {
    const host = getRangeSliderHost(this);
    if (this.apply && source !== 'button') return;
    if (host.points.join() === host.committed.join()) return;
    if (this.debounce > 0) {
      this.later('debounce', () => this.finish(source), this.debounce);
      return;
    }
    this.finish(source);
  }
  private finish(source: WarRangeSliderSource): void {
    const host = getRangeSliderHost(this);
    const detail = this.detail(host.active, source);
    if (!this.send('before-change', detail, true)) {
      this.setPoints([...host.committed]);
      return;
    }
    host.undoStack.push([...host.committed]);
    if (host.undoStack.length > this.historyLimit) host.undoStack.shift();
    host.redoStack = [];
    host.committed = [...host.points];
    host.stats[source] = (host.stats[source] ?? 0) + 1;
    this.send('change', detail);
    this.speak(this.describe(), 'normal');
    if (source !== 'sync') this.share();
    this.persist();
  }
  private speak(message: string, level: 'minimal' | 'normal' | 'verbose') {
    const host = getRangeSliderHost(this);
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    host.live.announce(
      this.announceLevel === 'verbose' && this.label
        ? `${this.label}: ${message}`
        : message,
    );
    this.send('announce', { message });
  }
  private share(): void {
    const host = getRangeSliderHost(this);
    if (!this.isConnected) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const find = (id: string) =>
      root.querySelector<WarRangeSlider>(`#${CSS.escape(id)}`);
    if (this.syncWith) {
      const other = find(this.syncWith);
      other?.applyValue(host.externalOf(host.points), 'sync');
    }
    if (this.link && this.cascade) {
      const other = find(this.link);
      if (other) {
        const next = this.cascade(host.externalOf(host.points));
        other.min = next.min;
        other.max = next.max;
      }
    }
  }
  private persist(): void {
    const host = getRangeSliderHost(this);
    const text = host.externalOf(host.points)
      .map((v) => v ?? '')
      .join(',');
    try {
      if (this.persistKey) localStorage.setItem(this.persistKey, text);
      if (this.syncUrl) {
        const view = this.ownerDocument.defaultView;
        if (view) {
          const url = new URL(view.location.href);
          url.searchParams.set(this.syncUrl, text);
          view.history.replaceState(view.history.state, '', url);
        }
      }
    } catch (error) {
      this.fail(error);
    }
  }
  private restore(): void {
    try {
      let text: string | null = null;
      if (this.syncUrl)
        text = new URL(
          this.ownerDocument.defaultView!.location.href,
        ).searchParams.get(this.syncUrl);
      if (!text && this.persistKey)
        text = localStorage.getItem(this.persistKey);
      if (text) this.value = parseRangeValue(text);
    } catch {
      // Storage can be blocked; the default value stays.
    }
  }
  private applyValue(
    value: WarRangeSliderValue | null,
    source: WarRangeSliderSource,
  ): void {
    const host = getRangeSliderHost(this);
    if (this.setPoints(host.pointsOf(value))) this.finish(source);
  }
}
