import type { TooltipReliability } from './tooltip-reliability.js';
import { type WarTooltipClock, stats, parsePositiveInteger, LOG_LIMIT, instances, visibility } from './tooltip-reliability-registry.js';
import { getReliabilityInternals, getReliabilityHost } from './tooltip-reliability-internals.js';
import { setBatchTimer, isHidden, getTimer, applyPatch, closeTimers, getContent, isReducedMotion } from './tooltip-reliability-timing.js';
import { loadReliabilityFeature, getChart } from './tooltip-reliability-loading.js';

/** Holds the clock, batching, incremental update and lifecycle behavior of the tooltip reliability state. */
export abstract class TooltipReliabilityBatchingBase {
  paused = false;


  // ---- clock, batching, performance ---------------------------------

  /** Clock. @exception default-path */
  get clock(): Required<WarTooltipClock> {
    const internals = getReliabilityInternals(this);
    const own = getReliabilityHost(this).host.clock;
    if (internals.merged && own === internals.ownClock) return internals.merged;
    const view = getReliabilityHost(this).host.ownerDocument.defaultView;
    internals.ownClock = own;
    return (internals.merged = {
      now: own ? () => own.now() : () => Date.now(),
      setTimeout: own
        ? (callback, delay) => own.setTimeout(callback, delay)
        : (callback, delay) => setTimeout(callback, delay),
      clearTimeout: own
        ? (handle) => own.clearTimeout(handle)
        : (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
      frame: own?.frame
        ? (callback) => own.frame!(callback)
        : (callback) =>
            view?.requestAnimationFrame
              ? view.requestAnimationFrame(callback)
              : setTimeout(callback, 16),
      cancelFrame: own?.cancelFrame
        ? (handle) => own.cancelFrame!(handle)
        : (handle) =>
            view?.cancelAnimationFrame
              ? view.cancelAnimationFrame(handle as number)
              : clearTimeout(handle as ReturnType<typeof setTimeout>),
    });
  }


  /** Runs `job` once on the next frame; repeated calls with a key replace it. */
  schedule(key: string, job: () => void): void {
    const internals = getReliabilityInternals(this);
    internals.calls++;
    internals.jobs.set(key, job);
    setBatchTimer(getReliabilityHost(this));
  }


  flush(): void {
    const internals = getReliabilityInternals(this);
    if (this.paused || isHidden(getReliabilityHost(this)) || !internals.jobs.size) return;
    const jobs = [...internals.jobs.values()];
    internals.jobs.clear();
    internals.batches++;
    internals.flushed += jobs.length;
    for (const job of jobs) {
      try {
        job();
      } catch (error) {
        getReliabilityHost(this).fail('handler', error);
      }
    }
  }


  /** Begin render. @exception default-path */
  beginRender(): void {
    const internals = getReliabilityInternals(this);
    internals.renderStart = getTimer(getReliabilityHost(this));
  }


  /** End render. @exception default-path */
  endRender(): void {
    const internals = getReliabilityInternals(this);
    internals.renders++;
    const ms = getTimer(getReliabilityHost(this)) - internals.renderStart;
    if (internals.connectedAt !== undefined) {
      stats.startupMs += getTimer(getReliabilityHost(this)) - internals.connectedAt;
      stats.started++;
      internals.connectedAt = undefined;
    }
    if (!getReliabilityHost(this).host.perf) return;
    internals.lastMs = ms;
    internals.worstMs = Math.max(internals.worstMs, ms);
    if (ms > parsePositiveInteger(getReliabilityHost(this).host.renderBudget, 16)) internals.overBudget++;
    internals.timings.push({ label: 'render', ms: Math.round(ms * 100) / 100 });
    if (internals.timings.length > LOG_LIMIT) internals.timings.shift();
  }


  // ---- incremental updates --------------------------------------------

  /** Queues a patch of whitelisted properties; returns how many differ. */
  queue(patch: Record<string, unknown>): number {
    const internals = getReliabilityInternals(this);
    let changed = 0;
    for (const [key, value] of Object.entries(patch)) {
      const current =
        key in internals.patch
          ? internals.patch[key]
          : (getReliabilityHost(this).host as unknown as Record<string, unknown>)[key];
      if (Object.is(current, value)) continue;
      internals.patch[key] = value;
      changed++;
    }
    if (changed) this.schedule('update', () => applyPatch(getReliabilityHost(this)));
    return changed;
  }


  pause(): void {
    const internals = getReliabilityInternals(this);
    this.paused = true;
    if (internals.frame !== undefined) this.clock.cancelFrame(internals.frame);
    internals.frame = undefined;
    closeTimers(getReliabilityHost(this));
    this.setAttr(getContent(getReliabilityHost(this)), 'data-updated', null);
  }


  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    setBatchTimer(getReliabilityHost(this));
  }


  visibilityChanged(): void {
    if (!isHidden(getReliabilityHost(this))) setBatchTimer(getReliabilityHost(this));
  }


  /** Flashes the content part when its text really changed. @exception default-path */
  noteContent(text: string): void {
    const internals = getReliabilityInternals(this);
    const previous = internals.lastText;
    internals.lastText = text;
    if (previous === undefined || previous === text) return;
    const content = getContent(getReliabilityHost(this));
    if (!content || this.paused) return;
    if (
      !getReliabilityHost(this).host.animateChanges ||
      isReducedMotion(getReliabilityHost(this)) ||
      !getReliabilityHost(this).host.getState().open
    ) {
      this.setAttr(content, 'data-updated', null);
      return;
    }
    this.setAttr(content, 'data-updated', '');
    const handle = this.clock.setTimeout(() => {
      internals.timers.delete(handle);
      this.setAttr(getContent(getReliabilityHost(this)), 'data-updated', null);
    }, 160);
    internals.timers.add(handle);
  }


  /** Writes an attribute only when its value would change. @exception default-path */
  setAttr(
    element: Element | null | undefined,
    name: string,
    value: string | null,
  ): void {
    if (!element) return;
    if (element.getAttribute(name) !== value) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  }


  // ---- lifecycle ---------------------------------------------------------

  /** Connected. @exception default-path */
  connected(): void {
    const internals = getReliabilityInternals(this);
    internals.connected = true;
    internals.connectedAt = getTimer(getReliabilityHost(this));
    instances.add(this as unknown as TooltipReliability);
    internals.materialised = !getReliabilityHost(this).host.lazyParts;
    const doc = getReliabilityHost(this).host.ownerDocument;
    if (!visibility.has(doc)) {
      const listener = () => {
        for (const item of instances)
          if (getReliabilityHost(item).host.ownerDocument === doc) item.visibilityChanged();
      };
      visibility.set(doc, listener);
      doc.addEventListener('visibilitychange', listener);
    }
    if (!getReliabilityHost(this).host.lazy) {
      loadReliabilityFeature(getReliabilityHost(this), 'extremes');
    }
  }


  /** Puts focus back on the trigger when the focused tip is going away. */
  restoreFocus(): void {
    const doc = getReliabilityHost(this).host.ownerDocument;
    const active = doc.activeElement;
    const target = getReliabilityHost(this).host.getState().target;
    const inside =
      active !== null &&
      active !== target &&
      (getReliabilityHost(this).host.contains(active) ||
        getReliabilityHost(this).host.shadowRoot?.contains(active) === true);
    if (inside && target?.isConnected && !getReliabilityHost(this).host.contains(target))
      target.focus({ preventScroll: true });
  }


  /** Releases every listener, timer, frame and observer owned by this instance. */
  release(): void {
    const internals = getReliabilityInternals(this);
    this.restoreFocus();
    internals.connected = false;
    instances.delete(this as unknown as TooltipReliability);
    const doc = getReliabilityHost(this).host.ownerDocument;
    if (![...instances].some((item) => getReliabilityHost(item).host.ownerDocument === doc)) {
      const listener = visibility.get(doc);
      if (listener) doc.removeEventListener('visibilitychange', listener);
      visibility.delete(doc);
    }
    if (internals.frame !== undefined) this.clock.cancelFrame(internals.frame);
    internals.frame = undefined;
    internals.jobs.clear();
    internals.patch = {};
    closeTimers(getReliabilityHost(this));
    for (const stop of internals.watchers) stop();
    internals.watchers.clear();
    internals.resizeTarget = undefined;
    internals.stopResize = internals.stopLazy = undefined;
    internals.size = { width: -1, height: -1 };
    internals.panel?.element.remove();
    internals.panel = undefined;
    internals.featureState.clear();
    internals.needed.clear();
    internals.connectedAt = undefined;
  }


  /** Drops caches so a destroyed tooltip holds no data. */
  dispose(): void {
    const internals = getReliabilityInternals(this);
    getChart(getReliabilityHost(this))?.drop(this);
    internals.failures.clear();
    internals.good.clear();
    internals.log = [];
    internals.timings = [];
    internals.lastText = undefined;
    internals.materialised = false;
  }


  resources() {
    const internals = getReliabilityInternals(this);
    return {
      watchers: internals.watchers.size,
      timers: internals.timers.size,
      frames: internals.frame === undefined ? 0 : 1,
    };
  }
}
