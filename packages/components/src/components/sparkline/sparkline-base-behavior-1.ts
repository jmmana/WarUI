import type { WarSparkline } from './war-sparkline.js';
import { shared } from './sparkline-shared.js';
import { type Series, type Scene, type WarSparklineMetrics } from './sparkline-types.js';
import { type WarSparklinePoint } from './sparkline-core.js';
import { live, resized, groups } from './sparkline-constants.js';
import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { dispose, unsubscribe, resize, subscribeSource, append, push, flush, resume, shownPoints, count } from './sparkline-stream.js';
import { getSparklineHost } from './sparkline-host.js';
import { resolvedLocale, text, formatValue, formatDate } from './sparkline-locale.js';
import { type WarSparklineMessages } from './sparkline-messages.js';
import { createModel, createWorker, cancel } from './sparkline-scene.js';
import { mirrored, draw } from './sparkline-shapes.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the sparkline. */
export class SparklineBaseBehavior1 extends WarElement {
  protected readonly uid = `war-sparkline-${++shared.ids}`;

  protected model: Series[] = [];

  protected scene: Scene = { shapes: [], positions: [] };

  protected metrics: WarSparklineMetrics = {
    data: 0,
    geometry: 0,
    render: 0,
    renders: 0,
    points: 0,
    drawn: 0,
  };

  protected pending: unknown[] = [];

  protected held: unknown[] = [];

  protected frame = 0;

  protected interacting = false;

  protected stopSource: (() => void) | undefined;

  protected resizeTimer: ReturnType<typeof setTimeout> | undefined;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected tipTimer: ReturnType<typeof setTimeout> | undefined;

  protected lastAnnounce = 0;

  protected audio: AudioContext | undefined;

  protected seenObserver: IntersectionObserver | undefined;

  protected job: { worker: Worker; url: string; done: () => void } | undefined;

  protected workerPoints = new Map<number, WarSparklinePoint[]>();

  protected errorCause = '';

  protected tabIndexSet = false;

  override connectedCallback(): void {
    super.connectedCallback();
    live.add(this as unknown as WarSparkline);
    this.disposables.add(() => live.delete(this as unknown as WarSparkline));
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => this.release());
    this.joinGroup();
    this.observeBox();
    this.subscribeSource();
    const view = this.ownerDocument.defaultView;
    const scheme = view?.matchMedia?.('(prefers-color-scheme: dark)');
    if (scheme?.addEventListener) {
      const changed = () => getSparklineHost(this).theme === 'auto' && getSparklineHost(this).themeChanged();
      scheme.addEventListener('change', changed);
      this.disposables.add(() => scheme.removeEventListener('change', changed));
    }
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && getSparklineHost(this).tip) getSparklineHost(this).tip = null;
    };
    this.ownerDocument.addEventListener('keydown', dismiss);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', dismiss),
    );
  }

  /** Releases observers, timers, workers and subscriptions; safe to call twice. */
  dispose(): void { dispose(getSparklineHost(this)); }

  /** Stops the `dataSource` subscription. @exception default-path */
  unsubscribe(): void { unsubscribe(getSparklineHost(this)); }

  protected release(): void {
    this.unsubscribe();
    this.cancel();
    getSparklineHost(this).stop();
    clearTimeout(this.resizeTimer);
    clearTimeout(this.announceTimer);
    clearTimeout(this.tipTimer);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    const plot = this.renderRoot?.querySelector('[part="plot"]');
    if (plot) {
      shared.resizer?.unobserve(plot);
      resized.delete(plot);
    }
    this.seenObserver?.disconnect();
    this.seenObserver = undefined;
    this.leaveGroup();
    this.workerPoints.clear();
  }

  protected observeBox(): void {
    void this.updateComplete.then(() => {
      const plot = this.renderRoot.querySelector('[part="plot"]');
      if (!plot || !this.isConnected) return;
      if (typeof ResizeObserver === 'function') {
        shared.resizer ??= new ResizeObserver((entries) => {
          for (const entry of entries)
            resized.get(entry.target)?.resize(entry.contentRect);
        });
        resized.set(plot, this as unknown as WarSparkline);
        shared.resizer.observe(plot);
      }
      if (
        (getSparklineHost(this).lazy || getSparklineHost(this).pauseHidden) &&
        typeof IntersectionObserver === 'function'
      ) {
        if (getSparklineHost(this).lazy) getSparklineHost(this).visible = false;
        this.seenObserver = new IntersectionObserver(
          (entries) => {
            const seen = entries.at(-1)!.isIntersecting;
            if (seen || getSparklineHost(this).pauseHidden) getSparklineHost(this).visible = seen;
            if (seen && !getSparklineHost(this).pauseHidden) this.seenObserver?.disconnect();
          },
          { rootMargin: getSparklineHost(this).rootMargin },
        );
        this.seenObserver.observe(this);
      }
    });
  }

  protected resize(rect: { width: number; height: number }): void { resize(getSparklineHost(this), rect); }

  protected joinGroup(): void {
    this.leaveGroup();
    if (!getSparklineHost(this).group) return;
    let members = groups.get(getSparklineHost(this).group);
    if (!members) groups.set(getSparklineHost(this).group, (members = new Set()));
    members.add(this as unknown as WarSparkline);
  }

  protected leaveGroup(): void {
    for (const [name, members] of groups) {
      members.delete(this as unknown as WarSparkline);
      if (!members.size) groups.delete(name);
    }
  }

  protected subscribeSource(): void { subscribeSource(getSparklineHost(this)); }

  /** Adds one or more points; they are drawn together in the next frame. */
  append(...points: unknown[]): void { append(getSparklineHost(this), ...points); }

  /** Alias of `append`. */
  push(...points: unknown[]): void { push(getSparklineHost(this), ...points); }

  protected flush(): void { flush(getSparklineHost(this)); }

  protected resume(): void { resume(getSparklineHost(this)); }

  /** The points that are currently shown (after window and missing value handling). */
  get shownPoints(): WarSparklinePoint[] { return shownPoints(getSparklineHost(this)); }

  protected get count(): number { return count(getSparklineHost(this)); }

  protected get resolvedLocale(): string { return resolvedLocale(getSparklineHost(this)); }

  protected get text(): WarSparklineMessages { return text(getSparklineHost(this)); }

  /** Formats a number with the locale, unit, currency, compact and digit settings. */
  formatValue(value: number | null): string { return formatValue(getSparklineHost(this), value); }

  /** Formats a time with the locale, time zone, calendar and digit settings. */
  formatDate(value: number): string { return formatDate(getSparklineHost(this), value); }

  protected build(): void { createModel(getSparklineHost(this)); }

  protected startWorker(order: number, points: WarSparklinePoint[], limit: number,): WarSparklinePoint[] { return createWorker(getSparklineHost(this), order, points, limit); }

  protected working: Promise<void> | undefined;

  /** Cancels a running worker job. */
  cancel(): void { cancel(getSparklineHost(this)); }

  protected get mirrored(): boolean { return mirrored(getSparklineHost(this)); }

  protected draw(): void { draw(getSparklineHost(this)); }
}
