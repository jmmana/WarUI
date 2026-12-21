import { resolveResponsive, parseRules, avoidShift, progressRatio, milestoneFor } from './placement.js';
import { clamp } from '../../base/variants.js';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseLifecycle } from './back-to-top-base-lifecycle.js';

/** Layout, progress and event binding of the back-to-top button. */
export abstract class BackToTopBaseLayout extends BackToTopBaseLifecycle {
  /** Mirrors placement settings (and the responsive rules for the current width) onto the host. */
  private syncLayout(): void {
    const host = getBackToTopHost(this);
    const width = this.view?.innerWidth ?? 0;
    const rule = resolveResponsive(parseRules(host.responsive), width);
    host.ruleHidden = rule.hidden;
    this.setAttribute('data-size', rule.size ?? host.size);
    this.setAttribute('data-position', rule.position ?? host.position);
    if (host.safeArea) this.removeAttribute('data-safe-area');
    else this.setAttribute('data-safe-area', 'off');
    const edge =
      typeof host.offset === 'number' && Number.isFinite(host.offset)
        ? `${clamp(host.offset, 0, 1000)}px`
        : undefined;
    host.edgeOffset = edge;
    const layer =
      typeof host.zIndex === 'number' && Number.isFinite(host.zIndex)
        ? Math.trunc(host.zIndex)
        : undefined;
    if (layer !== undefined) {
      host.layerValue = String(layer);
      host.layerSet = true;
    } else if (host.layerSet) {
      host.layerValue = undefined;
      host.layerSet = false;
    }
    this.toggleAttribute('data-lift', host.lift !== 0);
    host.applyNonce();
  }
  /** Vertical edge the button hugs, or null when it is centred on the side. */
  private get edge(): 'top' | 'bottom' | null {
    const host = getBackToTopHost(this);
    const position = this.getAttribute('data-position') ?? host.position;
    if (position.startsWith('top')) return 'top';
    if (position.startsWith('bottom')) return 'bottom';
    return null;
  }
  private avoidLift(): number {
    const host = getBackToTopHost(this);
    const edge = this.edge;
    const view = this.view;
    const base = this.renderRoot.querySelector('[part=base]');
    if (!edge || !view || !base || host.mode === 'inline' || !host.avoid)
      return 0;
    const others = host.avoider
      .elements(this.ownerDocument, host.avoid)
      .filter((el) => el !== this && !this.contains(el) && !host.isHidden(el))
      .map((el) => el.getBoundingClientRect());
    const height =
      this.ownerDocument.documentElement.clientHeight || view.innerHeight;
    const shift = avoidShift(
      edge,
      base.getBoundingClientRect(),
      others,
      height,
    );
    return edge === 'bottom' ? shift : -shift;
  }
  private trackProgress(top: number, range: number): void {
    const host = getBackToTopHost(this);
    if (!host.progress && !host.showPercent) return;
    const ratio = progressRatio(top, range);
    if (ratio !== host.ratio) host.ratio = ratio;
    const percent = Math.round(ratio * 100);
    const mark = milestoneFor(percent);
    const quiet = host.ruleHidden || host.visible === false;
    if (
      mark > host.milestone &&
      host.showPercent &&
      host.announceMilestones &&
      !quiet
    ) {
      host.announcement = this.formatMessage('readingProgress', {
        percent: this.formatNumber(mark),
      });
    }
    host.milestone = mark;
  }
  private get view(): Window | null {
    return this.ownerDocument.defaultView;
  }
  private get reducedMotion(): boolean {
    const host = getBackToTopHost(this);
    return (
      !host.animated ||
      host.motion === 'reduce' ||
      (host.motion === 'auto' &&
        this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
          true)
    );
  }
  /** `null` is the window, `undefined` a container that cannot be found. */
  private resolveContainer(): Element | null | undefined {
    const host = getBackToTopHost(this);
    const value = host.container;
    if (value instanceof Element) return value.isConnected ? value : undefined;
    const selector = typeof value === 'string' ? value.trim() : '';
    if (selector === '' || selector === 'window') return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    try {
      return (
        root.querySelector?.(selector) ??
        this.ownerDocument.querySelector(selector) ??
        undefined
      );
    } catch {
      return undefined;
    }
  }
  private queryAll(selector: string | undefined): Element[] {
    if (!selector?.trim()) return [];
    try {
      return [...this.ownerDocument.querySelectorAll(selector)];
    } catch {
      return [];
    }
  }
  private bind(): void {
    const host = getBackToTopHost(this);
    host.unbind?.();
    const view = this.view;
    if (!view || !this.isConnected) return;
    const target = this.resolveContainer();
    host.tracked = target;
    host.tracker.reset();
    const doc = this.ownerDocument;
    const schedule = (): void => this.schedule();
    const onKey = (event: KeyboardEvent): void => host.handleKey(event);
    const scrollEmitter: EventTarget = target ?? view;
    scrollEmitter.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    view.addEventListener('load', this.handleLoad);
    view.addEventListener('popstate', this.handleRestore);
    view.addEventListener('pageshow', this.handleRestore);
    view.visualViewport?.addEventListener('resize', schedule);
    doc.addEventListener('keydown', onKey);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(schedule);
      observer.observe(target ?? doc.documentElement);
      if (!target && doc.body) observer.observe(doc.body);
    }
    host.unbind = () => {
      scrollEmitter.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      view.removeEventListener('load', this.handleLoad);
      view.removeEventListener('popstate', this.handleRestore);
      view.removeEventListener('pageshow', this.handleRestore);
      view.visualViewport?.removeEventListener('resize', schedule);
      doc.removeEventListener('keydown', onKey);
      observer?.disconnect();
      if (host.frame !== undefined) view.cancelAnimationFrame?.(host.frame);
      host.frame = undefined;
      if (host.delayTimer !== undefined) {
        host.activeClock.clearTimeout(host.delayTimer);
        host.delayTimer = undefined;
      }
      host.avoider.stop();
      this.disposables.delete(host.unbind as () => void);
      host.unbind = undefined;
    };
    this.disposables.add(host.unbind);
    host.avoider.watch(doc, host.avoid ?? '', this);
  }
  private readonly handleLoad = (): void => {
    const host = getBackToTopHost(this);
    if (host.tracked === undefined) this.refresh();
  };
  /** Back/forward navigation: the browser restores its own position, so stop fighting it. */
  private readonly handleRestore = (): void => {
    const host = getBackToTopHost(this);
    if (host.restoreScroll === 'off') return;
    host.active?.stop('interrupted');
    host.tracker.reset();
    this.schedule();
  };
  private schedule(): void {
    const host = getBackToTopHost(this);
    if (host.pausedState || host.frame !== undefined) return;
    const view = this.view;
    if (!view) return;
    const run = (): void => {
      host.frame = undefined;
      host.evaluate();
    };
    host.frame =
      typeof view.requestAnimationFrame === 'function'
        ? view.requestAnimationFrame(run)
        : setTimeout(run, 16);
  }
}
