import {
  autoUpdate,
  computePosition,
  platform,
  type Placement,
  type VirtualElement,
} from '@floating-ui/dom';
import {
  composedParent,
  resolveTooltipElement,
  type WarTooltipPoint,
} from './tooltip-geometry.js';
import {
  addLayer,
  avoidance,
  boundaryFor,
  finite,
  middlewareFor,
  opposite,
  placementFor,
} from './tooltip-placement.js';
import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import {
  tooltipAppearanceStyles,
  tooltipAppearanceTokens,
} from './tooltip-appearance.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import { tooltipThemeStyles } from './tooltip-theme.js';
import { TOOLTIP_TOKEN_NAMES } from './tooltip-tokens.js';
import type { WarTooltip } from './war-tooltip.js';

type Anchor = HTMLElement | VirtualElement;
interface Bindings {
  natural: HTMLElement;
  anchor: () => Anchor | undefined;
  visible: () => boolean;
  missing: () => void;
  dismiss: () => boolean;
  scroll: (event: Event) => void;
  enter: (event: PointerEvent) => void;
  leave: (event: PointerEvent) => void;
  positioned: (detail: WarTooltipPositionDetail) => void;
}
const physicalPlatform = { ...platform, isRTL: () => false };
const tokens = [
  ...tooltipAppearanceTokens,
  ...TOOLTIP_TOKEN_NAMES,
  '--war-tooltip-background',
  '--war-tooltip-color',
  '--war-tooltip-max-width',
  '--war-color-on-surface',
  '--war-color-surface',
  '--war-z-tooltip',
  '--war-font-family',
  '--war-font-size-sm',
  '--war-line-height-normal',
  '--war-space-xs',
  '--war-space-sm',
  '--war-radius-sm',
];

export class TooltipPosition {
  private bindings?: Bindings;
  private portal?: {
    host: HTMLElement;
    panel: HTMLElement;
    destination: HTMLElement;
    body: HTMLElement;
    appearance: HTMLElement;
  };
  private popover = false;
  private cleanup?: () => void;
  private revision = 0;
  private layer?: ReturnType<typeof addLayer>;
  private layerPanel?: HTMLElement;
  private update?: () => void;
  private animation?: Animation;
  private cursor?: WarTooltipPoint;
  private goal?: WarTooltipPoint;
  private frame?: number;
  private locked?: Placement;
  constructor(private readonly host: WarTooltip) {}
  get panel(): HTMLElement | undefined {
    return this.portal?.panel ?? this.bindings?.natural;
  }
  refresh(): void {
    this.update?.();
  }

  pointer(event: PointerEvent, reset = false): void {
    if (reset) this.locked = undefined;
    const goal = (this.goal = { x: event.clientX, y: event.clientY });
    const view = this.host.ownerDocument.defaultView;
    const smoothing = finite(this.host.cursorSmoothing, 0, 0, 0.95);
    if (!this.bindings?.visible() || !this.cursor || !smoothing || !view) {
      this.cursor = goal;
      if (!this.host.autoUpdate) this.refresh();
      return;
    }
    if (this.frame !== undefined) return;
    const step = () => {
      this.frame = undefined;
      const from = this.cursor,
        to = this.goal;
      if (!from || !to) return;
      const dx = to.x - from.x,
        dy = to.y - from.y,
        done = Math.hypot(dx, dy) < 0.5;
      this.cursor = done
        ? to
        : {
            x: from.x + dx * (1 - smoothing),
            y: from.y + dy * (1 - smoothing),
          };
      if (!this.host.autoUpdate) this.refresh();
      if (!done) this.frame = view.requestAnimationFrame(step);
    };
    this.frame = view.requestAnimationFrame(step);
  }

  clearPointer(): boolean {
    const had = !!this.cursor;
    if (this.frame !== undefined)
      this.host.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.cursor = this.goal = undefined;
    this.locked = undefined;
    return had;
  }

  syncContent(natural?: HTMLElement): void {
    const portal = this.portal;
    if (!natural) return;
    const { background, color } = this.host.providerDefaults;
    for (const panel of [natural, portal?.panel]) {
      panel?.style.setProperty('--_tip-provider-background', background ?? '');
      panel?.style.setProperty('--_tip-provider-color', color ?? '');
    }
    if (!portal) return;
    const style = this.host.ownerDocument.defaultView?.getComputedStyle(
      this.host,
    );
    for (const token of tokens) {
      const value = style?.getPropertyValue(token).trim() ?? '';
      if (portal.host.style.getPropertyValue(token) !== value)
        portal.host.style.setProperty(token, value);
    }
    // Only write on change: the document-wide theme watcher observes
    // `data-war-theme`, and a same-value write would re-trigger this sync forever.
    const scheme = natural.getAttribute('data-scheme') ?? 'light';
    if (portal.host.getAttribute('data-war-theme') !== scheme)
      portal.host.setAttribute('data-war-theme', scheme);
    for (const name of [
      'data-type',
      'data-size',
      'data-density',
      'data-variant',
      'data-skeleton-enabled',
      'data-skeleton-active',
      'data-scheme',
      'data-unstyled',
    ]) {
      const value = natural.getAttribute(name);
      if (value === null) portal.panel.removeAttribute(name);
      else if (portal.panel.getAttribute(name) !== value)
        portal.panel.setAttribute(name, value);
    }
    for (const name of [
      '--_tip-align',
      '--_tip-opacity',
      '--_tip-blur',
      '--_tip-z-index',
    ])
      portal.panel.style.setProperty(
        name,
        natural.style.getPropertyValue(name),
      );
    portal.appearance.replaceChildren(
      ...Array.from(
        natural.querySelectorAll<HTMLElement>(
          '[data-header]:not([hidden]), [data-custom-header]:not([hidden]), [data-empty]:not([hidden]), [part=skeleton]:not([hidden]), [data-state]:not([hidden]), [data-error]:not([hidden])',
        ),
      ).map((original) => {
        const clone = original.cloneNode(true) as HTMLElement;
        const originals = original.querySelectorAll<HTMLSlotElement>('slot');
        clone.querySelectorAll<HTMLSlotElement>('slot').forEach((slot, i) => {
          const assigned = originals[i]?.assignedNodes({ flatten: true }) ?? [];
          slot.replaceWith(...assigned.map((node) => node.cloneNode(true)));
        });
        return clone;
      }),
    );
    const assigned = natural
      .querySelector<HTMLSlotElement>('slot[name=content]')
      ?.assignedNodes({ flatten: true });
    if (assigned?.length)
      portal.body.replaceChildren(
        ...assigned.map((node) => node.cloneNode(true)),
      );
    else
      portal.body.textContent =
        natural.querySelector('[data-text]')?.textContent ?? '';
  }

  private hideNative(panel: HTMLElement): void {
    if (this.popover && panel.isConnected) panel.hidePopover?.();
    this.popover = false;
    panel.removeAttribute('popover');
    panel.hidden = true;
  }

  private surface(bindings: Bindings): HTMLElement {
    const { host } = this,
      { natural } = bindings;
    const mount =
      host.container === 'viewport' || host.container === 'local'
        ? undefined
        : resolveTooltipElement(host, host.container);
    if (this.portal && this.portal.destination !== mount) {
      this.portal.host.remove();
      this.portal = undefined;
    }
    if (mount && !this.portal) {
      this.hideNative(natural);
      const doc = host.ownerDocument,
        holder = doc.createElement('span');
      holder.setAttribute('data-war-tooltip-portal', '');
      holder.style.display = 'contents';
      const root = holder.attachShadow({ mode: 'open' }),
        style = doc.createElement('style');
      style.textContent =
        tooltipSurfaceStyles.cssText +
        tooltipAppearanceStyles.cssText +
        tooltipThemeStyles.cssText;
      const nonce = host.nonce || host.getAttribute('nonce');
      if (nonce) style.setAttribute('nonce', nonce);
      const panel = doc.createElement('div'),
        appearance = doc.createElement('div'),
        body = doc.createElement('span'),
        arrow = doc.createElement('span');
      panel.setAttribute('role', 'tooltip');
      panel.setAttribute('part', 'tooltip bubble');
      body.setAttribute('data-content', '');
      panel.addEventListener('pointerenter', bindings.enter);
      panel.addEventListener('pointerleave', bindings.leave);
      panel.addEventListener('pointercancel', bindings.leave);
      arrow.setAttribute('part', 'arrow');
      arrow.setAttribute('aria-hidden', 'true');
      panel.append(appearance, body, arrow);
      root.append(style, panel);
      mount.append(holder);
      this.portal = {
        host: holder,
        panel,
        destination: mount,
        body,
        appearance,
      };
      this.syncContent(natural);
    }
    const panel = this.portal?.panel ?? natural;
    panel.hidden = false;
    panel.removeAttribute('aria-hidden');
    if (
      !this.portal &&
      host.container !== 'local' &&
      !this.popover &&
      typeof panel.showPopover === 'function'
    ) {
      try {
        panel.setAttribute('popover', 'manual');
        panel.showPopover();
        this.popover = true;
      } catch {
        panel.removeAttribute('popover');
      }
    } else if (host.container === 'local' && this.popover) {
      panel.hidePopover?.();
      panel.removeAttribute('popover');
      this.popover = false;
    }
    return panel;
  }

  private avoidElements(): HTMLElement[] {
    const value = this.host.avoid;
    if (typeof value === 'string' && value.trim()) {
      try {
        return [
          ...(
            this.host.getRootNode() as Document | ShadowRoot
          ).querySelectorAll<HTMLElement>(value),
        ];
      } catch {
        return [];
      }
    }
    return Array.isArray(value)
      ? value.filter(
          (node: unknown): node is HTMLElement =>
            node instanceof HTMLElement &&
            node.isConnected &&
            node.ownerDocument === this.host.ownerDocument,
        )
      : [];
  }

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
    let request = 0,
      entrance = enter;
    if (enter || !panel.style.top) panel.setAttribute('data-positioning', '');
    if (this.layerPanel !== panel) {
      this.layer?.remove();
      this.layerPanel = panel;
      this.layer = addLayer(doc, { panel, dismiss: bindings.dismiss });
    }
    const arrow = panel.querySelector<HTMLElement>('[part=arrow]');
    const update = () => {
      const latest = ++request;
      if ((context && !context.isConnected) || !bindings.anchor()) {
        bindings.missing();
        return;
      }
      const view = doc.defaultView,
        style = view?.getComputedStyle(context ?? host);
      const place = (name: string) =>
        placementFor(
          name,
          host.logical,
          host.directionHint() ?? style?.direction,
          style?.writingMode,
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
        ...boundaryFor(host, host.boundary),
        padding: finite(host.padding, 8, 0, 200),
      };
      const probe = (
        bindings.natural.getRootNode() as ShadowRoot
      ).querySelector<HTMLElement>('[data-tooltip-measure]');
      const css = probe && view?.getComputedStyle(probe),
        size = finite(host.arrowSize, 8, 2, 40);
      const gap =
        finite(
          host.gap,
          finite(Number.parseFloat(css?.top ?? ''), 8, -160, 400),
          -160,
          400,
        ) + (host.arrow ? size / 2 : 0);
      const cross = finite(
        host.offset,
        finite(Number.parseFloat(css?.left ?? ''), 0, -400, 400),
        -400,
        400,
      );
      panel.style.setProperty(
        '--_tip-grace',
        `${Math.max(8, Math.min(24, gap))}px`,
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
      const max =
        typeof host.maxWidth === 'number'
          ? `${finite(host.maxWidth, 352, 1, 3000)}px`
          : host.maxWidth;
      if (max && view?.CSS?.supports('max-width', max))
        panel.style.setProperty('--_tip-max', max);
      else panel.style.removeProperty('--_tip-max');
      const protectedElements = this.avoidElements();
      const collision =
        protectedElements.length || host.stacking !== 'allow'
          ? avoidance(bounds, () => ({
              elements: protectedElements.filter(
                (item) => item !== context && item !== panel,
              ),
              earlier:
                host.stacking === 'allow' ? [] : (this.layer?.previous() ?? []),
              closeOldest: host.stacking === 'close-oldest',
            }))
          : undefined;
      const middleware = middlewareFor({
        bounds,
        gap,
        cross,
        fallbacks,
        collision,
        flip: host.flip && !(follow && this.locked),
        shift: host.shift,
        arrow:
          host.arrow && arrow
            ? { element: arrow, padding: finite(host.arrowOffset, 4, 0, 100) }
            : undefined,
      });
      void computePosition(reference, panel, {
        strategy: 'fixed',
        placement: preferred,
        platform: physicalPlatform,
        middleware,
      }).then(
        (result) => {
          if (
            this.revision !== revision ||
            request !== latest ||
            !bindings.visible()
          )
            return;
          if (follow) this.locked ??= result.placement;
          const placement = result.placement ?? preferred,
            side = placement.split('-')[0] as keyof typeof opposite;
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
          if (entrance) this.motion(panel, true);
          entrance = false;
          bindings.positioned({
            x: result.x,
            y: result.y,
            placement,
            middleware: middleware.flatMap((step) => (step ? [step.name] : [])),
          });
        },
        () => {
          if (this.revision === revision && request === latest)
            panel.removeAttribute('data-positioning');
        },
      );
    };
    const scroll = new AbortController(),
      direction = host.autoUpdate ? new MutationObserver(update) : undefined;
    for (
      let node: Node | null = context ?? null;
      node;
      node = composedParent(node)
    ) {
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
      ? autoUpdate(reference, panel, update, { animationFrame: true })
      : undefined;
    if (!host.autoUpdate) update();
    this.cleanup = () => {
      scroll.abort();
      direction?.disconnect();
      untrack?.();
    };
  }

  private motion(panel: HTMLElement, enter: boolean, done?: () => void): void {
    const host = this.host,
      view = host.ownerDocument.defaultView,
      duration = finite(host.duration, 140, 0, 5000);
    if (
      !duration ||
      !panel.animate ||
      (host.animation !== 'fade' && host.animation !== 'scale') ||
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
        transform: host.animation === 'scale' ? 'scale(.94)' : 'none',
      },
      to = { opacity: 1, transform: 'none' };
    const easing = view?.CSS?.supports('animation-timing-function', host.easing)
      ? host.easing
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
