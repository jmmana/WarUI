import type {
  CardMetrics,
  CardPerf,
  CardResourceReport,
  CardTestPart,
} from './card-reliability.js';
import { getLoud, createListener, isDeterministic, getTime, getMetricsOn, getPerf } from './card-input-events.js';
import { getResources, getQueued, getSize, getContentState, getLastMetricsReport, getTestPart } from './card-theme-expansion.js';
import { getCardHost } from './card-host.js';
import { CardActionsPointerBase } from './card-base-actions-pointer.js';

/** Holds the size queue, release, animation, fault, metrics and test part state of the card. */
export class CardReliabilityStateBase extends CardActionsPointerBase {
  protected readonly bound = new Set<() => void>();

  protected readonly stats = {
    renders: 0,
    updates: 0,
    layoutReads: 0,
    resizeEvents: 0,
    resizeHandled: 0,
  };

  protected measureQueued = false;

  protected sizeQueued = false;

  protected pendingSize: { width: number; height: number } | undefined;

  protected sizeNow: { width: number; height: number } | undefined;

  protected sizeFallback: (() => void) | undefined;

  protected sizeRetry = false;

  protected slotFallback: (() => void) | undefined;

  protected viewObserver: IntersectionObserver | undefined;

  protected near = false;

  protected realised = false;

  protected appliedPhase: 'ready' | 'deferred' | undefined;

  protected releaseCancel: (() => void) | undefined;

  protected releaseDue = false;

  protected animation: Animation | undefined;

  protected animationToken = 0;

  protected holding = false;

  protected requeueExpand = false;

  protected readonly logged = new Set<string>();

  protected work:
    | {
        type: 'expand' | 'collapse';
        start: number;
        queuedMs: number;
        rendered?: number;
        animStart?: number;
        height: number;
      }
    | undefined;

  protected queuedMs = 0;

  protected faultCount = 0;

  protected readonly retriesByError = new Map<string, number>();

  protected lastMetrics: CardMetrics | undefined;

  protected get loud(): boolean {
    return getLoud(getCardHost(this));
  }

  /** Adds a listener that `disconnectedCallback` removes again; returns its remover. */
  protected listen(
    target: EventTarget,
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): () => void {
    return createListener(getCardHost(this), target, type, handler, options);
  }

  /** Snapshot mode: this card or the page is in test mode. */
  get isDeterministic(): boolean {
    return isDeterministic(getCardHost(this));
  }

  protected time(): number {
    return getTime(getCardHost(this));
  }

  protected get metricsOn(): boolean {
    return getMetricsOn(getCardHost(this));
  }

  /** Counters of the work this card did: renders, update cycles and layout reads. */
  get perf(): CardPerf {
    return getPerf(getCardHost(this));
  }

  /** What the card holds right now: timers, observers, listeners, scheduled work and cached geometry. `0` everywhere after it left the document. */
  get resources(): CardResourceReport {
    return getResources(getCardHost(this));
  }

  /** Whether the card waits in the expand queue. */
  get queued(): boolean {
    return getQueued(getCardHost(this));
  }

  /** Size of the card as last observed; `undefined` before the first observation. */
  get size(): { width: number; height: number } | undefined {
    return getSize(getCardHost(this));
  }

  /** `deferred` while a lazy body waits for expansion or the viewport, otherwise `ready`. */
  get contentState(): 'ready' | 'deferred' {
    return getContentState(getCardHost(this));
  }

  /** The metrics of the last expand or collapse, when metrics were on. */
  get lastMetricsReport(): CardMetrics | undefined {
    return getLastMetricsReport(getCardHost(this));
  }

  /** An internal element by test part (`toggle`, `body`, `header`, `footer`, `actions`, `media`, `fallback`, `retry`). */
  testPart(part: CardTestPart): HTMLElement | null {
    return getTestPart(getCardHost(this), part);
  }
}
