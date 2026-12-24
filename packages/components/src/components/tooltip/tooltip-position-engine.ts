import type { Placement } from '@floating-ui/dom';
import { createLayerHandle, resolvePlacement, getBoundary, parseFiniteNumber, computeAvoidance, createMiddleware, opposite } from './tooltip-placement.js';
import type { VirtualElement, Boundary } from '@floating-ui/dom';
import { syncWithAnchor, getFloatingLibrary, handleWithFloating } from '../../controllers/overlay/floating-loader.js';
import { readMotionDuration } from '../../controllers/overlay/motion-token.js';
import { composedParent } from './tooltip-geometry.js';
import { type Bindings, applyPhysicalPlatform } from './tooltip-position-base-state.js';
import { TooltipPositionSurfaceBase } from './tooltip-position-base-surface.js';
import type { WarTooltip } from './war-tooltip.js';

/** The start of the enter animation for each animation name. */
const enterFrom = { fade: 'none', scale: 'scale(.95)', slide: 'translateY(0.5rem)' };

/** The app's duration, or the shared token while the default of 140 is in place. */
function readDuration(host: WarTooltip): number {
  const own = parseFiniteNumber(host.duration, 140, 0, 5000);
  if (own !== 140 || host.hasAttribute('duration')) return own;
  return readMotionDuration(host, own);
}

/** The app's easing, or the shared enter or exit token while the default is in place. */
function readEasing(host: WarTooltip, enter: boolean): string {
  if (host.easing !== 'ease-out' || host.hasAttribute('easing')) return host.easing;
  const style = host.ownerDocument.defaultView?.getComputedStyle(host);
  const token = style?.getPropertyValue(`--war-easing-${enter ? 'enter' : 'exit'}`).trim();
  return token || host.easing;
}

export class TooltipPosition extends TooltipPositionSurfaceBase {
  start(bindings: Bindings, enter = false): void {
    this.stop(false);
    const anchor = bindings.anchor();
    if (!anchor) {
      bindings.missing();
      return;
    }
    this.bindings = bindings;
    const host = this.host,
      panel = this.surface(bindings),
      doc = host.ownerDocument;
    const context =
      anchor instanceof HTMLElement ? anchor : anchor.contextElement;
    const follow = host.followCursor && !!this.cursor;
    const reference = follow
      ? {
          contextElement: context,
          getBoundingClientRect: () => DOMRect.fromRect(this.cursor),
        }
      : anchor;
    const revision = this.revision;
    const progress = { request: 0, entrance: enter };
    if (enter || !panel.style.top) panel.setAttribute('data-positioning', '');
    this.syncLayer(panel, doc, bindings);
    const arrow = panel.querySelector<HTMLElement>('[part=arrow]');
    const update = () => {
      // Still downloading: the panel keeps `data-positioning`, and this runs again on arrival.
      if (!getFloatingLibrary()) return;
      const latest = ++progress.request;
      if ((context && !context.isConnected) || !bindings.anchor()) {
        bindings.missing();
        return;
      }
      const { gap, size, view, bounds, cross, fallbacks, preferred } = this.resolvePlacementOptions(doc, context, host, follow, bindings);
      applyPanelGeometry(panel, gap, arrow, host, size, anchor, view);
      const middleware = this.resolveMiddleware(host, bounds, context, panel, gap, cross, fallbacks, follow, arrow);
      this.computeAndApplyPosition(reference, panel, preferred, middleware, revision, progress, latest, bindings, follow, arrow, size);
    };
    this.syncAutoUpdate(host, update, context, bindings, reference, panel);
  }

  /** Computes the floating position and applies it, the arrow and the entrance motion to the panel. */
  private computeAndApplyPosition(reference: HTMLElement | VirtualElement, panel: HTMLElement, preferred: Placement, middleware: ReturnType<typeof createMiddleware>, revision: number, progress: { request: number; entrance: boolean; }, latest: number, bindings: Bindings, follow: boolean, arrow: HTMLElement | null, size: number) {
    const floating = getFloatingLibrary()!;
    void floating.computePosition(reference, panel, {
      strategy: 'fixed',
      placement: preferred,
      platform: applyPhysicalPlatform(floating.platform),
      middleware,
    }).then(
      (result) => {
        if (this.revision !== revision ||
          progress.request !== latest ||
          !bindings.visible())
          return;
        if (follow) this.locked ??= result.placement;
        const placement = result.placement ?? preferred, side = placement.split('-')[0] as keyof typeof opposite;
        panel.dataset.placement = placement;
        panel.dataset.side = side;
        panel.style.left = `${result.x}px`;
        panel.style.top = `${result.y}px`;
        if (arrow) {
          const point = result.middlewareData?.arrow;
          arrow.style.cssText = '';
          if (point?.x !== undefined) arrow.style.left = `${point.x}px`;
          if (point?.y !== undefined) arrow.style.top = `${point.y}px`;
          arrow.style.setProperty(opposite[side], `-${size / 2}px`);
        }
        panel.removeAttribute('data-positioning');
        if (progress.entrance) this.motion(panel, true);
        progress.entrance = false;
        bindings.positioned({
          x: result.x,
          y: result.y,
          placement,
          middleware: middleware.flatMap((step) => (step ? [step.name] : [])),
        });
      },
      () => {
        if (this.revision === revision && progress.request === latest)
          panel.removeAttribute('data-positioning');
      }
    );
  }

  /** Creates the stacking layer of the panel when the panel changed. */
  private syncLayer(panel: HTMLElement, doc: Document, bindings: Bindings) {
    if (this.layerPanel !== panel) {
      this.layer?.remove();
      this.layerPanel = panel;
      this.layer = createLayerHandle(doc, { panel, dismiss: bindings.dismiss });
    }
  }

  /** Resolves the placement, fallbacks, bounds, gap and cross offset of the panel. */
  private resolvePlacementOptions(doc: Document, context: Element | undefined, host: WarTooltip, follow: boolean, bindings: Bindings) {
    const view = doc.defaultView, style = view?.getComputedStyle(context ?? host);
    const place = (name: string) => resolvePlacement(
      name,
      host.logical,
      host.directionHint() ?? style?.direction,
      style?.writingMode
    );
    const preferred = follow
      ? (this.locked ?? place(host.placement))
      : place(host.placement);
    const fallbacks = (
      typeof host.fallbackPlacements === 'string'
        ? host.fallbackPlacements.split(/[\s,]+/).filter(Boolean)
        : []
    ).map(place);
    const bounds = {
      ...getBoundary(host, host.boundary),
      padding: parseFiniteNumber(host.padding, 8, 0, 200),
    };
    const probe = (
      bindings.natural.getRootNode() as ShadowRoot
    ).querySelector<HTMLElement>('[data-tooltip-measure]');
    const css = probe && view?.getComputedStyle(probe), size = parseFiniteNumber(host.arrowSize, 8, 2, 40);
    const gap = parseFiniteNumber(
      host.gap,
      parseFiniteNumber(Number.parseFloat(css?.top ?? ''), 8, -160, 400),
      -160,
      400
    ) + (host.arrow ? size / 2 : 0);
    const cross = parseFiniteNumber(
      host.offset,
      parseFiniteNumber(Number.parseFloat(css?.left ?? ''), 0, -400, 400),
      -400,
      400
    );
    return { gap, size, view, bounds, cross, fallbacks, preferred };
  }

  /** Resolves the avoidance elements, the collision options and the middleware list. */
  private resolveMiddleware(host: WarTooltip, bounds: { padding: number; boundary: Boundary; rootBoundary: "viewport"; altBoundary?: boolean; }, context: Element | undefined, panel: HTMLElement, gap: number, cross: number, fallbacks: Placement[], follow: boolean, arrow: HTMLElement | null) {
    const protectedElements = this.avoidElements();
    const collision = protectedElements.length || host.stacking !== 'allow'
      ? computeAvoidance(bounds, () => ({
        elements: protectedElements.filter(
          (item) => item !== context && item !== panel
        ),
        earlier: host.stacking === 'allow' ? [] : (this.layer?.previous() ?? []),
        closeOldest: host.stacking === 'close-oldest',
      }))
      : undefined;
    const middleware = createMiddleware({
      bounds,
      gap,
      cross,
      fallbacks,
      collision,
      flip: host.flip && !(follow && this.locked),
      shift: host.shift,
      arrow: host.arrow && arrow
        ? { element: arrow, padding: parseFiniteNumber(host.arrowOffset, 4, 0, 100) }
        : undefined,
    });
    return middleware;
  }

  /** Binds the scroll listeners and the auto-update loop that keep the panel in place. */
  private syncAutoUpdate(host: WarTooltip, update: () => void, context: Element | undefined, bindings: Bindings, reference: HTMLElement | VirtualElement, panel: HTMLElement) {
    const scroll = new AbortController(), direction = host.autoUpdate ? new MutationObserver(update) : undefined;
    for (let node: Node | null = context ?? null; node; node = composedParent(node)) {
      if (node instanceof Element)
        direction?.observe(node, {
          attributes: true,
          attributeFilter: ['dir', 'style', 'class'],
        });
      if (node instanceof ShadowRoot)
        node.addEventListener('scroll', bindings.scroll, {
          capture: true,
          signal: scroll.signal,
        });
    }
    this.update = update;
    const untrack = host.autoUpdate
      ? syncWithAnchor(reference, panel, update, { animationFrame: true })
      : undefined;
    if (!host.autoUpdate) handleWithFloating(() => this.update === update && update());
    this.cleanup = () => {
      scroll.abort();
      direction?.disconnect();
      untrack?.();
    };
  }

  protected motion(panel: HTMLElement, enter: boolean, done?: () => void): void {
    const host = this.host,
      view = host.ownerDocument.defaultView,
      duration = readDuration(host);
    if (
      !duration ||
      !panel.animate ||
      !(host.animation in enterFrom) ||
      host.motion === 'reduce' ||
      (host.motion !== 'full' &&
        view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    ) {
      done?.();
      return;
    }
    panel.style.transformOrigin =
      opposite[panel.dataset.side as keyof typeof opposite] ?? 'center';
    const from = {
        opacity: 0,
        transform: enterFrom[host.animation as keyof typeof enterFrom],
      },
      to = { opacity: 1, transform: 'none' };
    const wanted = readEasing(host, enter);
    const easing = view?.CSS?.supports('animation-timing-function', wanted)
      ? wanted
      : 'ease-out';
    try {
      const animation = (this.animation = panel.animate(
        enter ? [from, to] : [to, from],
        { duration, easing },
      ));
      void animation.finished.then(
        () => {
          if (this.animation === animation) {
            this.animation = undefined;
            done?.();
          }
        },
        () => {},
      );
    } catch {
      done?.();
    }
  }

  stop(hide = true, animate = false): void {
    this.revision++;
    this.cleanup?.();
    this.cleanup = undefined;
    this.update = undefined;
    this.animation?.cancel();
    this.animation = undefined;
    if (!hide) return;
    this.layer?.remove();
    this.layer = undefined;
    this.layerPanel = undefined;
    this.clearPointer();
    const panel = this.panel;
    if (!panel) return;
    panel.setAttribute('aria-hidden', 'true');
    const finish = () => {
      if (this.portal?.panel === panel) {
        this.portal.host.remove();
        this.portal = undefined;
      } else this.hideNative(panel);
    };
    if (animate && !panel.hasAttribute('data-positioning'))
      this.motion(panel, false, finish);
    else finish();
  }
}

/** Sets the offset, arrow, width and max-width custom properties of the panel. */
function applyPanelGeometry(panel: HTMLElement, gap: number, arrow: HTMLElement | null, host: WarTooltip, size: number, anchor: HTMLElement | VirtualElement, view: (Window & typeof globalThis) | null) {
  panel.style.setProperty(
    '--_tip-grace',
    `${Math.max(8, Math.min(24, gap))}px`
  );
  if (arrow) {
    arrow.hidden = !host.arrow;
    arrow.dataset.shape =
      host.arrowShape === 'diamond' ? 'diamond' : 'triangle';
    panel.style.setProperty('--_arrow-size', `${size}px`);
  }
  const width = `${Math.max(0, anchor.getBoundingClientRect().width)}px`;
  panel.style.width = host.matchWidth === 'exact' ? width : '';
  panel.style.minWidth =
    host.matchWidth === 'minimum'
      ? `min(${width}, var(--_tip-max, var(--war-tooltip-max-width, 22rem)), calc(100vw - 16px), var(--_tip-available, 100vw))`
      : '';
  const max = typeof host.maxWidth === 'number'
    ? `${parseFiniteNumber(host.maxWidth, 352, 1, 3000)}px`
    : host.maxWidth;
  if (max && view?.CSS?.supports('max-width', max))
    panel.style.setProperty('--_tip-max', max);
  else panel.style.removeProperty('--_tip-max');
}
