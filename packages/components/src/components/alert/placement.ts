import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface PlacementHost extends ReactiveControllerHost, HTMLElement {
  open: boolean;
  placement: 'inline' | 'banner' | 'toast' | 'contextual';
  placementBreakpoints:
    { [minWidth: number]: 'inline' | 'banner' | 'toast' } | undefined;
  position:
    'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
  bannerTarget: string | Element | undefined;
  sticky: boolean;
  fixed: boolean;
  offset: number;
  stack: string;
  stackGap: number;
  stackOffset: number;
  avoidCollisions: string;
  collisionPadding: number;
  portal: boolean;
  portalHost: string | Element | undefined;
  maxWidth: string;
  measure: number;
  align: 'start' | 'center' | 'end';
  safeArea: boolean;
  safeAreaPadding: number;
  anchor: string | Element | undefined;
  side: 'top' | 'bottom' | 'start' | 'end';
}

const stacks = new Map<string, Set<PlacementHost>>();
const OWNED = [
  'position',
  'z-index',
  'inset-block-start',
  'inset-block-end',
  'inset-inline-start',
  'inset-inline-end',
  'inline-size',
  'max-inline-size',
  'margin-inline',
  'translate',
  'padding-block',
  'padding-inline',
  'top',
  'left',
] as const;

export function resolveElement(
  from: HTMLElement,
  target: string | Element | undefined,
): Element | null {
  if (target instanceof Element) return target;
  if (!target?.trim()) return null;
  try {
    return from.ownerDocument.querySelector(target);
  } catch {
    return null;
  }
}

/** First side with enough room, starting with the preferred one. */
export function fitSide(
  preferred: PlacementHost['side'],
  anchor: { top: number; bottom: number; left: number; right: number },
  size: { width: number; height: number },
  view: { width: number; height: number },
  rtl = false,
): PlacementHost['side'] {
  const left = anchor.left >= size.width;
  const right = view.width - anchor.right >= size.width;
  const fits = {
    top: anchor.top >= size.height,
    bottom: view.height - anchor.bottom >= size.height,
    start: rtl ? right : left,
    end: rtl ? left : right,
  };
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  const order = [
    preferred,
    opposite[preferred],
    'bottom',
    'top',
    'end',
    'start',
  ] as const;
  return order.find((side) => fits[side]) ?? preferred;
}

export class PlacementController implements ReactiveController {
  private stackName = '';
  private touched = false;
  private origin?: Comment;
  private moving = false;
  private listening = false;

  constructor(private readonly host: PlacementHost) {
    host.addController(this);
  }

  /** True while the element is being moved to or from its portal. */
  get isMoving(): boolean {
    return this.moving;
  }

  hostDisconnected(): void {
    if (this.moving) return;
    this.leaveStack();
    this.listen(false);
    this.origin?.remove();
    this.origin = undefined;
  }

  private readonly onViewport = (): void => this.host.requestUpdate();

  private listen(on: boolean): void {
    const view = this.host.ownerDocument.defaultView;
    if (!view || on === this.listening) return;
    this.listening = on;
    const method = on ? 'addEventListener' : 'removeEventListener';
    view[method]('resize', this.onViewport);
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
    this.listen(Boolean(this.host.placementBreakpoints));
    this.movePortal();
    this.apply();
  }

  private movePortal(): void {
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
    this.moving = true;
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
    this.moving = false;
  }

  private leaveStack(): void {
    const set = stacks.get(this.stackName);
    if (!set) return;
    set.delete(this.host);
    this.stackName = '';
    for (const other of set) other.requestUpdate();
  }

  private stackedOffset(): number {
    const host = this.host;
    const key = host.stack ? `${host.stack}:${host.position}` : '';
    if (key !== this.stackName || !host.open) {
      this.leaveStack();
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

  private collisionOffset(edge: 'top' | 'bottom'): number {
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
    const stacked = this.stackedOffset();
    const edge = host.position.startsWith('bottom') ? 'bottom' : 'top';
    const block = edge === 'top' ? 'inset-block-start' : 'inset-block-end';
    const distance = `${Math.max(host.offset, this.collisionOffset(edge)) + stacked}px`;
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
    if (placement === 'toast') {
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
    if (css.position === 'fixed' || css.position === 'sticky')
      css['z-index'] = 'var(--war-z-toast, 1000)';
    if (host.maxWidth) css['max-inline-size'] = host.maxWidth;
    else if (host.measure > 0) css['max-inline-size'] = `${host.measure}ch`;
    if (host.align !== 'start' && css['max-inline-size'] && !css.position)
      css['margin-inline'] = host.align === 'center' ? 'auto' : 'auto 0';
    if (host.safeArea) {
      const pad = `${host.safeAreaPadding}px`;
      css['padding-block'] =
        `calc(env(safe-area-inset-top, 0px) + ${pad}) calc(env(safe-area-inset-bottom, 0px) + ${pad})`;
      css['padding-inline'] =
        `calc(env(safe-area-inset-left, 0px) + ${pad}) calc(env(safe-area-inset-right, 0px) + ${pad})`;
    }
    if (placement === 'contextual') this.applyContextual(css);
    if (host.dataset.placement !== placement && this.touched)
      host.dataset.placement = placement;
    const keys = OWNED.filter((key) => css[key] !== undefined);
    if (!keys.length && !this.touched) return;
    this.touched = true;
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
    const side = fitSide(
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
