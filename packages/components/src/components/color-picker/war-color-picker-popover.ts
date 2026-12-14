import { WarColorPicker } from './war-color-picker.js';
import './war-color-picker-overlay.js';
import { features, type OverlayHost } from './features.js';
import type { WarColorPickerOpenReason } from './types.js';
import { listen, track } from './teardown.js';

/**
 * Opt-in popover behaviour (area 11): dismissal rules, layer stack, collision
 * resolution with fallbacks, cross-axis shift, arrow, throttled repositioning
 * and detach handling. It wraps the base overlay feature without replacing it.
 */
type H = OverlayHost;
type Rec = Record<string, unknown>;
interface Veto {
  event: Event;
  preventDefault(): void;
  defaultPrevented: boolean;
}
const rec = (h: object) => h as Rec;
const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : d;
const ov = features.overlay!;
const base = { ...ov };
let layers: H[] = [];
const origin = new WeakMap<object, 'inside' | 'outside'>();
const handled = new WeakSet<Event>();
const lastPlacement = new WeakMap<object, string>();
const override = new WeakMap<object, { x: number; y: number; width: number }>();
const wired = new WeakSet<object>();
const warned = new WeakSet<object>();
const pending = new WeakSet<object>();

const open = () => {
  layers = layers.filter((l) => l.isConnected && l.isOpen);
  return layers;
};
function veto(event: Event): Veto {
  const v: Veto = {
    event,
    defaultPrevented: false,
    preventDefault() {
      v.defaultPrevented = true;
    },
  };
  return v;
}
function decide(h: H, decision: string, event: Event): void {
  h.event('interactOutside', { decision, type: event.type });
}
function covered(h: H, path: EventTarget[]): boolean {
  const i = open().indexOf(h);
  return (
    i >= 0 &&
    open()
      .slice(i + 1)
      .some((l) => path.includes(l))
  );
}
function ignored(h: H, path: EventTarget[]): boolean {
  const sel = rec(h).outsideIgnore;
  const list = Array.isArray(sel) ? sel.join(',') : sel;
  if (typeof list !== 'string' || !list) return false;
  return path.some((n) => n instanceof Element && n.matches(list));
}
function close(h: H, event: Event, reason: WarColorPickerOpenReason): void {
  const r = rec(h);
  const v = veto(event);
  (r.onInteractOutside as ((x: Veto) => void) | undefined)?.(v);
  if (v.defaultPrevented) return decide(h, 'vetoed', event);
  decide(h, 'closed', event);
  ov.requestOpen(h, false, reason);
}
function outside(h: H, event: PointerEvent): void {
  const path = event.composedPath();
  const inside = path.includes(h) || covered(h, path);
  origin.set(h, inside ? 'inside' : 'outside');
  if (!h.isOpen || inside) return;
  const r = rec(h);
  if (r.closeOnOutsideClick === false)
    return decide(h, 'ignored: disabled', event);
  if (ignored(h, path)) return decide(h, 'ignored: region', event);
  if (r.outsideClickEvent === 'click') return;
  if (event.button > 0 && event.pointerType === 'mouse')
    return decide(h, 'ignored: secondary button', event);
  close(h, event, 'outside');
}
function clickOutside(h: H, event: MouseEvent): void {
  const r = rec(h);
  if (!h.isOpen || r.outsideClickEvent !== 'click') return;
  const path = event.composedPath();
  const from = origin.get(h);
  origin.delete(h);
  if (from === 'inside') return decide(h, 'ignored: originated inside', event);
  if (path.includes(h) || covered(h, path) || ignored(h, path)) return;
  if (r.closeOnOutsideClick === false) return;
  close(h, event, 'outside');
}
function escape(h: H, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !h.isOpen || handled.has(event)) return;
  if (event.isComposing) return;
  const list = open();
  const top = list[list.length - 1] ?? h;
  const path = event.composedPath();
  if (!path.includes(h) && !path.includes(top)) return;
  handled.add(event);
  const r = rec(top);
  if (r.closeOnEscape === false) return;
  const v = veto(event);
  (r.onEscapeKeyDown as ((x: Veto) => void) | undefined)?.(v);
  if (v.defaultPrevented) return;
  event.preventDefault();
  ov.requestOpen(top, false, 'escape');
}
function chain(h: H): Set<object> {
  const set = new Set<object>();
  let n = rec(h).layerParent as object | undefined;
  while (n && !set.has(n)) {
    set.add(n);
    n = rec(n).layerParent as object | undefined;
  }
  return set;
}
function requestOpen(h: H, open: boolean, reason: WarColorPickerOpenReason) {
  if (open && !h.isOpen && rec(h).exclusiveOpen !== false) {
    const keep = chain(h);
    for (const other of [...layers])
      if (other !== h && !keep.has(other))
        base.requestOpen(other, false, 'programmatic');
  }
  if (!open && h.isOpen) {
    const i = layers.indexOf(h);
    if (i >= 0)
      for (const child of layers.splice(i + 1).reverse())
        base.requestOpen(child, false, 'programmatic');
  }
  base.requestOpen(h, open, reason);
}

/* ---- geometry ---- */
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const box = (r: DOMRect): Box => ({
  left: r.left,
  top: r.top,
  right: r.right,
  bottom: r.bottom,
});
function boundary(h: H): Box {
  const r = rec(h).collisionBoundary;
  const el =
    typeof r === 'string'
      ? (h.closest(r) ?? h.ownerDocument.querySelector(r))
      : r instanceof Element
        ? r
        : null;
  if (el) return box(el.getBoundingClientRect());
  const v = h.ownerDocument.defaultView;
  return {
    left: 0,
    top: 0,
    right: v?.innerWidth ?? 1024,
    bottom: v?.innerHeight ?? 768,
  };
}
const OPP = {
  top: 'bottom',
  bottom: 'top',
  start: 'end',
  end: 'start',
} as const;
type Side = keyof typeof OPP;
function enhanced(h: H): boolean {
  const r = rec(h);
  return [
    'fallbackPlacements',
    'collisionPadding',
    'collisionBoundary',
    'sticky',
    'arrow',
    'crossOffset',
    'offsetFor',
  ].some((k) => r[k] !== undefined && r[k] !== false);
}
function anchorOf(h: H): HTMLElement | undefined {
  return (
    h.anchorElement ??
    (h.trigger === 'custom'
      ? h.triggerElement
      : (h.shadowRoot?.querySelector<HTMLElement>('.trigger') ?? undefined))
  );
}
function compute(h: H, anchor: HTMLElement, panel: HTMLElement) {
  const r = rec(h);
  const a = anchor.getBoundingClientRect();
  const height = panel.getBoundingClientRect().height;
  const width = h.geometry.width;
  const b = boundary(h);
  const pad = num(r.collisionPadding, 8);
  const rtl =
    h.ownerDocument.defaultView?.getComputedStyle(h).direction === 'rtl';
  const [rawSide, align = 'center'] = h.placement.split('-') as [Side, string?];
  const cross = num(r.crossOffset, 0);
  const gap = (pl: string) =>
    typeof r.offsetFor === 'function'
      ? Number((r.offsetFor as (p: string) => number)(pl))
      : h.offset;
  const phys = (s: Side) =>
    s === 'start'
      ? rtl
        ? 'right'
        : 'left'
      : s === 'end'
        ? rtl
          ? 'left'
          : 'right'
        : s;
  const place = (side: Side) => {
    const d = gap(`${side}-${align}`);
    const p = phys(side);
    const vertical = p === 'top' || p === 'bottom';
    let x: number, y: number;
    if (vertical) {
      x =
        align === 'start'
          ? rtl
            ? a.right - width
            : a.left
          : align === 'end'
            ? rtl
              ? a.left
              : a.right - width
            : a.left + a.width / 2 - width / 2;
      x += cross;
      y = p === 'bottom' ? a.bottom + d : a.top - d - height;
    } else {
      y =
        align === 'start'
          ? a.top
          : align === 'end'
            ? a.bottom - height
            : a.top + a.height / 2 - height / 2;
      y += cross;
      x = p === 'right' ? a.right + d : a.left - d - width;
    }
    return { x, y, vertical, phys: p };
  };
  const over = (side: Side, extra: number) => {
    const p = place(side);
    return p.vertical
      ? Math.max(
          b.top + pad + extra - p.y,
          p.y + height - (b.bottom - pad - extra),
        )
      : Math.max(
          b.left + pad + extra - p.x,
          p.x + width - (b.right - pad - extra),
        );
  };
  const prev = lastPlacement.get(h)?.split('-')[0];
  const fallbacks = Array.isArray(r.fallbackPlacements)
    ? (r.fallbackPlacements as string[]).map((s) => s.split('-')[0] as Side)
    : [OPP[rawSide]];
  const candidates: Side[] =
    h.flip === false ? [rawSide] : [rawSide, ...fallbacks];
  let side = candidates[0]!;
  if (candidates.length > 1) {
    const hyst = prev && prev !== rawSide ? 8 : 0;
    const fit = candidates.find((c, i) => over(c, i === 0 ? hyst : 0) <= 0);
    side =
      fit ??
      candidates.reduce((best, c) => (over(c, 0) < over(best, 0) ? c : best));
  }
  const p = place(side);
  let { x, y } = p;
  if (h.shift !== false) {
    const lo = p.vertical ? b.left + pad : b.top + pad;
    const hi = p.vertical ? b.right - pad - width : b.bottom - pad - height;
    const clampTo = (v: number, min: number, max: number) =>
      max < min ? min : Math.min(max, Math.max(min, v));
    let cur = clampTo(p.vertical ? x : y, lo, hi);
    if (r.sticky !== 'always') {
      const keep = Math.min(8, p.vertical ? a.width : a.height);
      const size = p.vertical ? width : height;
      const s = p.vertical ? a.left : a.top;
      const e = p.vertical ? a.right : a.bottom;
      cur = clampTo(cur, s - size + keep, e - keep);
    }
    if (p.vertical) x = cur;
    else y = cur;
  }
  const arrowSize = num(r.arrowSize, 8);
  const arrowPad = num(r.arrowPadding, 8);
  const span = p.vertical ? width : height;
  const center = p.vertical
    ? a.left + a.width / 2 - x
    : a.top + a.height / 2 - y;
  const arrow = Math.min(
    Math.max(center - arrowSize / 2, arrowPad),
    Math.max(arrowPad, span - arrowPad - arrowSize),
  );
  return { x, y, width, side, align, arrow, phys: p.phys };
}
const PORTAL = 'viewport inline body';
function portalTarget(h: H): void {
  const t: string = h.portalTarget;
  if (!t || PORTAL.split(' ').includes(t) || warned.has(h)) return;
  if (!h.ownerDocument.querySelector(t)) {
    warned.add(h);
    h.warn(`Portal target "${t}" was not found; falling back to the viewport.`);
  }
}
function anchorHidden(anchor: HTMLElement): boolean {
  const a = anchor.getBoundingClientRect();
  if (!a.width && !a.height) return false;
  const first: Node = anchor.getRootNode();
  let n: Element | null =
    anchor.parentElement ?? (first instanceof ShadowRoot ? first.host : null);
  while (n) {
    const o = anchor.ownerDocument.defaultView?.getComputedStyle(n);
    if (
      o &&
      /(auto|scroll|hidden|clip)/.test(
        `${o.overflow}${o.overflowX}${o.overflowY}`,
      )
    ) {
      const c = n.getBoundingClientRect();
      if (c.width || c.height)
        if (
          a.bottom <= c.top ||
          a.top >= c.bottom ||
          a.right <= c.left ||
          a.left >= c.right
        )
          return true;
    }
    const root: Node = n.getRootNode();
    n = n.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return false;
}
const ARROW_CSS =
  '.arrow{position:absolute;inline-size:var(--war-cp-arrow-size,8px);block-size:var(--war-cp-arrow-size,8px);' +
  'background:var(--war-color-border,currentColor);border-radius:2px;pointer-events:none}' +
  '.overlay[data-arrow-edge="top"] .arrow{top:0;left:var(--war-cp-arrow-offset,8px)}' +
  '.overlay[data-arrow-edge="bottom"] .arrow{bottom:0;left:var(--war-cp-arrow-offset,8px)}' +
  '.overlay[data-arrow-edge="left"] .arrow{left:0;top:var(--war-cp-arrow-offset,8px)}' +
  '.overlay[data-arrow-edge="right"] .arrow{right:0;top:var(--war-cp-arrow-offset,8px)}';
function post(h: H, panel: HTMLElement): void {
  const r = rec(h);
  const anchor = anchorOf(h);
  if (r.zIndex !== undefined)
    h.style.setProperty('--war-overlay-z-index', String(Number(r.zIndex)));
  portalTarget(h);
  if (!anchor) return;
  if (enhanced(h)) {
    const g = compute(h, anchor, panel);
    const inline = h.portalTarget === 'inline';
    const o = inline ? h.getBoundingClientRect() : { left: 0, top: 0 };
    const geo = { x: g.x - o.left, y: g.y - o.top, width: g.width };
    const prev = override.get(h);
    override.set(h, geo);
    panel.dataset.placement = g.side;
    if (JSON.stringify(prev) !== JSON.stringify(geo)) h.requestUpdate();
    if (r.arrow) {
      let el = panel.querySelector<HTMLElement>(':scope > .arrow');
      if (!el) {
        el = h.ownerDocument.createElement('span');
        el.className = 'arrow';
        el.setAttribute('aria-hidden', 'true');
        panel.append(el);
      }
      panel.dataset.arrowEdge = (
        { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
      )[g.phys as 'top'];
      panel.style.setProperty('--war-cp-arrow-offset', `${g.arrow}px`);
      panel.style.setProperty(
        '--war-cp-arrow-size',
        `${num(r.arrowSize, 8)}px`,
      );
    } else {
      panel.querySelector(':scope > .arrow')?.remove();
      delete panel.dataset.arrowEdge;
    }
  } else override.delete(h);
  const resolved = panel.dataset.placement ?? '';
  if (resolved && lastPlacement.get(h) !== resolved) {
    const first = lastPlacement.has(h);
    lastPlacement.set(h, resolved);
    if (first) {
      const d = { placement: resolved };
      h.event('placementChange', d);
      (r.onPlacementChange as ((x: unknown) => void) | undefined)?.(d);
    }
  }
  const hidden = anchorHidden(anchor);
  if (r.hideWhenDetached) panel.style.visibility = hidden ? 'hidden' : '';
  if (hidden && r.closeOnAnchorHidden)
    base.requestOpen(h, false, 'programmatic');
}
function sync(h: H): void {
  if (!h.isConnected) return;
  const i = layers.indexOf(h);
  if (h.isOpen && i < 0) layers.push(h);
  else if (!h.isOpen && i >= 0) layers.splice(i, 1);
  const root = h.shadowRoot;
  if (root && !root.querySelector('style[data-popover]')) {
    const s = h.ownerDocument.createElement('style');
    s.setAttribute('data-popover', '');
    s.textContent = ARROW_CSS;
    root.append(s);
  }
  if (wired.has(h)) return;
  wired.add(h);
  listen(
    h,
    h.ownerDocument,
    'click',
    (e) => clickOutside(h, e as MouseEvent),
    true,
  );
  track(h, () => {
    wired.delete(h);
    layers = layers.filter((l) => l !== h);
  });
}
function updated(h: H, changed: Map<PropertyKey, unknown>): void {
  base.updated(h, changed);
  sync(h);
  const panel = h.shadowRoot?.querySelector<HTMLElement>('.overlay');
  if (h.isOpen && h.displayMode !== 'inline' && !h.modalLike && panel)
    post(h, panel);
}
function position(h: H): void {
  if (rec(h).autoUpdate === false) return;
  const win = h.ownerDocument.defaultView;
  if (!win?.requestAnimationFrame) return run(h);
  if (pending.has(h)) return;
  pending.add(h);
  win.requestAnimationFrame(() => {
    pending.delete(h);
    run(h);
  });
}
function run(h: H): void {
  base.position(h);
  const panel = h.shadowRoot?.querySelector<HTMLElement>('.overlay');
  if (h.isOpen && h.displayMode !== 'inline' && !h.modalLike && panel)
    post(h, panel);
}
function placement(h: H): string {
  const g = override.get(h);
  return g && enhanced(h) && !h.modalLike
    ? `.overlay { left: ${g.x}px; top: ${g.y}px; width: ${g.width}px; }`
    : base.placement(h);
}
Object.assign(ov, {
  outside,
  escape,
  requestOpen,
  updated,
  position,
  placement,
});

for (const name of [
  'closeOnOutsideClick',
  'closeOnEscape',
  'onInteractOutside',
  'onEscapeKeyDown',
  'outsideIgnore',
  'outsideClickEvent',
  'fallbackPlacements',
  'collisionBoundary',
  'collisionPadding',
  'onPlacementChange',
  'sticky',
  'arrow',
  'arrowPadding',
  'arrowSize',
  'crossOffset',
  'offsetFor',
  'zIndex',
  'autoUpdate',
  'hideWhenDetached',
  'closeOnAnchorHidden',
  'exclusiveOpen',
  'layerParent',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'updatePosition', {
  value(this: H) {
    run(this);
  },
});
Object.defineProperty(WarColorPicker.prototype, 'layerStack', {
  get() {
    return [...open()];
  },
});

interface Gate {
  event: Event;
  defaultPrevented: boolean;
  preventDefault(): void;
}
declare module './war-color-picker.js' {
  interface WarColorPicker {
    closeOnOutsideClick: boolean | undefined;
    closeOnEscape: boolean | undefined;
    onInteractOutside: ((gate: Gate) => void) | undefined;
    onEscapeKeyDown: ((gate: Gate) => void) | undefined;
    outsideIgnore: string | string[] | undefined;
    outsideClickEvent: 'pointerdown' | 'click' | undefined;
    fallbackPlacements: string[] | undefined;
    collisionBoundary: string | Element | undefined;
    collisionPadding: number | undefined;
    onPlacementChange: ((detail: { placement: string }) => void) | undefined;
    sticky: 'partial' | 'always' | undefined;
    arrow: boolean | undefined;
    arrowPadding: number | undefined;
    arrowSize: number | undefined;
    crossOffset: number | undefined;
    offsetFor: ((placement: string) => number) | undefined;
    zIndex: number | undefined;
    autoUpdate: boolean | undefined;
    hideWhenDetached: boolean | undefined;
    closeOnAnchorHidden: boolean | undefined;
    trapFocus: boolean | undefined;
    exclusiveOpen: boolean | undefined;
    layerParent: WarColorPicker | undefined;
    updatePosition(): void;
    readonly layerStack: WarColorPicker[];
  }
}
