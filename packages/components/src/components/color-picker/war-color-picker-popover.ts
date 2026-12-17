import { listen, track } from './teardown.js';
import { WarColorPicker } from './war-color-picker.js';
import { type H, warned, rec, num, override, lastPlacement, base, layers, wired, pending, ov, open } from './war-color-picker-popover-internals.js';
import { anchorOf, enhanced, compute } from './war-color-picker-popover-geometry.js';
import { clickOutside, outside, escape, requestOpen } from './war-color-picker-popover-dismissal.js';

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

/** Creates the arrow element and positions it on the facing edge. */
function applyArrow(
  h: H,
  panel: HTMLElement,
  g: { arrow: number; phys: string },
): void {
  const r = rec(h);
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
}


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
    if (r.arrow) applyArrow(h, panel, g);
    else {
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
    layers.splice(0, layers.length, ...layers.filter((l) => l !== h));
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

