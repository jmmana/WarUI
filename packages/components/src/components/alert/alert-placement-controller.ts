import type { ReactiveController } from 'lit';
import { type PlacementHost, stacks, OWNED, resolveElement, getFitSide } from './alert-placement-geometry.js';

type CssMap = Partial<Record<(typeof OWNED)[number], string>>;

/** Fill the fixed-position CSS of a toast placement. */
function applyToastCss(
  host: PlacementHost,
  css: CssMap,
  block: 'inset-block-start' | 'inset-block-end',
  distance: string,
): void {
  const offset = `${host.offset}px`;
  const column = host.position.split('-')[1];
  css.position = 'fixed';
  css[block] = distance;
  css['max-inline-size'] = `calc(100% - ${host.offset * 2}px)`;
  css['inline-size'] = '22rem';
  if (column === 'start') css['inset-inline-start'] = offset;
  else if (column === 'end') css['inset-inline-end'] = offset;
  else {
    css['inset-inline-start'] = '50%';
    css.translate = host.matches(':dir(rtl)') ? '50%' : '-50%';
  }
}

/** Fill the safe-area padding CSS when the host asks for it. */
function applySafeAreaCss(host: PlacementHost, css: CssMap): void {
  if (!host.safeArea) return;
  const pad = `${host.safeAreaPadding}px`;
  css['padding-block'] =
    `calc(env(safe-area-inset-top, 0px) + ${pad}) calc(env(safe-area-inset-bottom, 0px) + ${pad})`;
  css['padding-inline'] =
    `calc(env(safe-area-inset-left, 0px) + ${pad}) calc(env(safe-area-inset-right, 0px) + ${pad})`;
}

export class PlacementController implements ReactiveController {
  private stackName = '';
  private isTouched = false;
  private origin?: Comment;
  private hasMoving = false;
  private isListening = false;

  constructor(private readonly host: PlacementHost) {
    host.addController(this);
  }

  /** True while the element is being moved to or from its portal. */
  get isMoving(): boolean {
    return this.hasMoving;
  }

  hostDisconnected(): void {
    if (this.hasMoving) return;
    this.handleStack();
    this.applyListen(false);
    this.origin?.remove();
    this.origin = undefined;
  }

  private readonly handleViewport = (): void => this.host.requestUpdate();

  private applyListen(on: boolean): void {
    const view = this.host.ownerDocument.defaultView;
    if (!view || on === this.isListening) return;
    this.isListening = on;
    const method = on ? 'addEventListener' : 'removeEventListener';
    view[method]('resize', this.handleViewport);
  }

  /** The placement for the current viewport width. */
  get effective(): PlacementHost['placement'] {
    const { placement, placementBreakpoints } = this.host;
    if (!placementBreakpoints) return placement;
    const width = this.host.ownerDocument.defaultView?.innerWidth ?? 0;
    const match = Object.keys(placementBreakpoints)
      .map(Number)
      .filter((min) => width >= min)
      .sort((a, b) => b - a)[0];
    return match === undefined
      ? placement
      : (placementBreakpoints[match] ?? placement);
  }

  hostUpdated(): void {
    this.applyListen(Boolean(this.host.placementBreakpoints));
    this.updatePortal();
    this.apply();
  }

  private updatePortal(): void {
    const host = this.host;
    if (!host.isConnected) return;
    const banner = this.effective === 'banner';
    const wanted = host.portal || (banner && host.bannerTarget);
    const target = wanted
      ? (resolveElement(
          host,
          host.portal ? host.portalHost : host.bannerTarget,
        ) ?? (host.portal ? host.ownerDocument.body : null))
      : null;
    this.hasMoving = true;
    if (target && host.parentNode !== target && !host.contains(target)) {
      if (!this.origin) {
        this.origin = host.ownerDocument.createComment('war-alert portal');
        host.before(this.origin);
      }
      target.append(host);
    } else if (!target && this.origin) {
      this.origin.replaceWith(host);
      this.origin = undefined;
    }
    this.hasMoving = false;
  }

  private handleStack(): void {
    const set = stacks.get(this.stackName);
    if (!set) return;
    set.delete(this.host);
    this.stackName = '';
    for (const other of set) other.requestUpdate();
  }

  private getStackedOffset(): number {
    const host = this.host;
    const key = host.stack ? `${host.stack}:${host.position}` : '';
    if (key !== this.stackName || !host.open) {
      this.handleStack();
      if (key && host.open) {
        this.stackName = key;
        const set = stacks.get(key) ?? new Set();
        stacks.set(key, set.add(host));
        for (const other of set) if (other !== host) other.requestUpdate();
      }
    }
    let total = 0;
    for (const other of stacks.get(this.stackName) ?? []) {
      if (other === host) break;
      total +=
        (other.getBoundingClientRect().height || host.stackOffset) +
        host.stackGap;
    }
    return total;
  }

  private getCollisionOffset(edge: 'top' | 'bottom'): number {
    const { avoidCollisions, collisionPadding, ownerDocument } = this.host;
    if (!avoidCollisions) return 0;
    let obstacles: Element[];
    try {
      obstacles = [...ownerDocument.querySelectorAll(avoidCollisions)];
    } catch {
      return 0;
    }
    const height = ownerDocument.defaultView?.innerHeight ?? 0;
    return obstacles.reduce((max, element) => {
      const rect = element.getBoundingClientRect();
      const used = edge === 'top' ? rect.bottom : height - rect.top;
      const near =
        edge === 'top' ? rect.top < height / 2 : rect.bottom > height / 2;
      return near ? Math.max(max, used + collisionPadding) : max;
    }, 0);
  }

  private apply(): void {
    const host = this.host;
    const placement = this.effective;
    const css: Partial<Record<(typeof OWNED)[number], string>> = {};
    const offset = `${host.offset}px`;
    const stacked = this.getStackedOffset();
    const edge = host.position.startsWith('bottom') ? 'bottom' : 'top';
    const block = edge === 'top' ? 'inset-block-start' : 'inset-block-end';
    const distance = `${Math.max(host.offset, this.getCollisionOffset(edge)) + stacked}px`;
    if (host.sticky) {
      css.position = 'sticky';
      css['inset-block-start'] = offset;
    }
    if (host.fixed) {
      css.position = 'fixed';
      css[block] = distance;
      css['inset-inline-start'] = offset;
      css['inset-inline-end'] = offset;
    }
    if (placement === 'banner') {
      css['inline-size'] = '100%';
    }
    if (placement === 'toast') applyToastCss(host, css, block, distance);
    if (css.position === 'fixed' || css.position === 'sticky')
      css['z-index'] = 'var(--war-z-toast, 1000)';
    if (host.maxWidth) css['max-inline-size'] = host.maxWidth;
    else if (host.measure > 0) css['max-inline-size'] = `${host.measure}ch`;
    if (host.align !== 'start' && css['max-inline-size'] && !css.position)
      css['margin-inline'] = host.align === 'center' ? 'auto' : 'auto 0';
    applySafeAreaCss(host, css);
    if (placement === 'contextual') this.applyContextual(css);
    if (host.dataset.placement !== placement && this.isTouched)
      host.dataset.placement = placement;
    const keys = OWNED.filter((key) => css[key] !== undefined);
    if (!keys.length && !this.isTouched) return;
    this.isTouched = true;
    host.dataset.placement = placement;
    for (const key of OWNED) {
      const value = css[key];
      if (value === undefined) host.style.removeProperty(key);
      else host.style.setProperty(key, value);
    }
  }

  private applyContextual(
    css: Partial<Record<(typeof OWNED)[number], string>>,
  ): void {
    const host = this.host;
    const anchor = resolveElement(host, host.anchor);
    const view = host.ownerDocument.defaultView;
    if (!anchor || !view) return;
    const a = anchor.getBoundingClientRect();
    const size = host.getBoundingClientRect();
    const rtl = host.matches(':dir(rtl)');
    const side = getFitSide(
      host.side,
      a,
      size,
      { width: view.innerWidth, height: view.innerHeight },
      rtl,
    );
    host.dataset.side = side;
    const physical =
      side === 'start'
        ? rtl
          ? 'end'
          : 'start'
        : side === 'end'
          ? rtl
            ? 'start'
            : 'end'
          : side;
    const gap = host.offset;
    css.position = 'fixed';
    css['inline-size'] = 'max-content';
    css.top = `${physical === 'top' ? a.top - size.height - gap : physical === 'bottom' ? a.bottom + gap : a.top}px`;
    css.left = `${physical === 'start' ? a.left - size.width - gap : physical === 'end' ? a.right + gap : a.left}px`;
  }
}
