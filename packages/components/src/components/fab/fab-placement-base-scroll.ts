import { parseShowIn, MAX_SCROLL_THRESHOLD, DEFAULT_SCROLL_THRESHOLD, computeScrollStep, MAX_COLLAPSE_DELAY_MS, DEFAULT_COLLAPSE_DELAY_MS } from './fab-placement.js';
import { clamp } from '../../base/variants.js';
import type { WarFabVisibilityReason } from './fab-placement-base-state.js';
import { FabPlacementStateBase } from './fab-placement-base-state.js';
import type { WarFab } from './war-fab.js';


/** Holds the scroll tracking, collapse and focus handling of the fab placement controller. */
export abstract class FabPlacementScrollBase extends FabPlacementStateBase {

  /** Implemented by a later class of the chain. */
  protected abstract evaluate(): void;

  /** Implemented by a later class of the chain. */
  protected abstract avoidSelector(): string;

  /** Implemented by a later class of the chain. */
  protected abstract readonly onPointerDown: (event: PointerEvent) => void;

  /** Implemented by a later class of the chain. */
  protected abstract readonly onClick: (event: Event) => void;

  /** Implemented by a later class of the chain. */
  protected abstract readonly onKeydown: (event: KeyboardEvent) => void;

  /** Implemented by a later class of the chain. */
  protected abstract apply(): void;

  /** Implemented by a later class of the chain. */
  protected abstract visibilityChanged(reason: WarFabVisibilityReason): void;
  // ----- watchers -----

  protected stop(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
    clearTimeout(this.collapseTimer);
  }


  protected restart(): void {
    this.stop();
    const view = this.view;
    if (!view) return;
    const host = this.host;
    const listen = (
      target: EventTarget | null | undefined,
      type: string,
      handler: EventListener,
      options?: AddEventListenerOptions | boolean,
    ) => {
      if (!target) return;
      target.addEventListener(type, handler, options);
      this.cleanups.push(() =>
        target.removeEventListener(type, handler, options),
      );
    };
    const sync = () => this.evaluate();
    listen(view, 'resize', () => {
      this.setCollapsed(false);
      sync();
    });
    listen(view, 'popstate', sync);
    listen(view, 'hashchange', sync);
    const navigation = (view as unknown as { navigation?: EventTarget })
      .navigation;
    listen(navigation, 'navigatesuccess', sync);
    listen(view.visualViewport, 'resize', sync);
    listen(view.visualViewport, 'scroll', sync);
    if (host.hideOnScroll || host.collapseOnScroll) this.watchScroll(listen);
    this.syncAvoidanceObservers(host, listen, view, sync);
    this.evaluate();
  }


  /** Starts the avoidance observers and the drag listeners of the fab placement. */
  private syncAvoidanceObservers(host: WarFab, listen: (target: EventTarget | null | undefined, type: string, handler: EventListener, options?: AddEventListenerOptions | boolean) => void, view: Window, sync: () => void) {
    const sections = parseShowIn(host.showIn).some(
      (rule) => !rule.replace(/^!/, '').startsWith('/')
    );
    if (this.avoidSelector() || sections) {
      listen(view, 'scroll', sync, { capture: true, passive: true });
      const Observer = (view as Window & typeof globalThis).MutationObserver;
      const body = host.ownerDocument.body;
      if (Observer && body) {
        const observer = new Observer(sync);
        observer.observe(body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'hidden', 'style'],
        });
        this.cleanups.push(() => observer.disconnect());
      }
    }
    if (host.movable) {
      listen(host, 'pointerdown', this.onPointerDown as EventListener);
      listen(host, 'click', this.onClick, true);
      listen(host, 'keydown', this.onKeydown as EventListener, true);
    }
  }

  protected watchScroll(
    listen: (
      target: EventTarget | null | undefined,
      type: string,
      handler: EventListener,
      options?: AddEventListenerOptions,
    ) => void,
  ): void {
    const host = this.host;
    const source = this.scroller();
    if (!source) return;
    this.track = { last: source.y(), travel: 0 };
    listen(
      source.target,
      'scroll',
      () => {
        const y = source.y();
        const previous = this.track.last;
        const threshold = clamp(
          host.scrollThreshold,
          0,
          MAX_SCROLL_THRESHOLD,
          DEFAULT_SCROLL_THRESHOLD,
        );
        const direction = computeScrollStep(this.track, y, threshold);
        if (host.collapseOnScroll && y !== previous) this.scrolling();
        if (!host.hideOnScroll) return;
        if (y <= 0) this.setScrollHidden(false);
        else if (direction === 'up') this.setScrollHidden(false);
        else if (direction === 'down' && source.max() > threshold)
          this.setScrollHidden(true);
      },
      { passive: true },
    );
  }


  protected scroller():
    { target: EventTarget; y: () => number; max: () => number } | undefined {
    const view = this.view;
    const doc = this.host.ownerDocument;
    if (!view) return undefined;
    const selector = this.host.scrollTarget;
    if (selector) {
      let element: Element | null = null;
      try {
        element = doc.querySelector(selector);
      } catch {
        element = null;
      }
      if (element)
        return {
          target: element,
          y: () => element.scrollTop,
          max: () => element.scrollHeight - element.clientHeight,
        };
    }
    return {
      target: view,
      y: () => view.scrollY,
      max: () => doc.documentElement.scrollHeight - view.innerHeight,
    };
  }


  protected scrolling(): void {
    this.setCollapsed(true);
    clearTimeout(this.collapseTimer);
    this.collapseTimer = setTimeout(
      () => this.setCollapsed(false),
      clamp(
        this.host.collapseDelay,
        0,
        MAX_COLLAPSE_DELAY_MS,
        DEFAULT_COLLAPSE_DELAY_MS,
      ),
    );
  }


  protected setCollapsed(value: boolean): void {
    if (this.collapsed === value) return;
    this.collapsed = value;
    this.host.requestUpdate();
    this.apply();
    this.host.emitPlacement('collapse-change', { collapsed: value });
  }


  protected setScrollHidden(value: boolean): void {
    if (this.scrollHidden === value) return;
    if (value && this.hasFocus()) return;
    this.scrollHidden = value;
    this.visibilityChanged('scroll');
  }


  protected hasFocus(): boolean {
    const active = this.host.ownerDocument.activeElement;
    return (
      !!this.host.shadowRoot?.activeElement ||
      (active !== null && this.host.contains(active))
    );
  }
}
