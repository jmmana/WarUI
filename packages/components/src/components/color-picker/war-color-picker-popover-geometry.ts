import { type H, rec, lastPlacement, num } from './war-color-picker-popover-internals.js';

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

export function enhanced(h: H): boolean {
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

export function anchorOf(h: H): HTMLElement | undefined {
  return (
    h.anchorElement ??
    (h.trigger === 'custom'
      ? h.triggerElement
      : (h.shadowRoot?.querySelector<HTMLElement>('.trigger') ?? undefined))
  );
}

interface PopoverBox {
  a: DOMRect;
  width: number;
  height: number;
  b: ReturnType<typeof boundary>;
  pad: number;
  rtl: boolean;
  align: string;
  cross: number;
}


/** Maps a logical side to a physical one for the writing direction. */
function resolvePhysicalSide(side: Side, rtl: boolean): string {
  if (side === 'start') return rtl ? 'right' : 'left';
  if (side === 'end') return rtl ? 'left' : 'right';
  return side;
}


/** Computes the unshifted panel position for one side. */
function placeOnSide(h: H, box: PopoverBox, side: Side) {
  const { a, width, height, rtl, align, cross } = box;
  const r = rec(h);
  const d =
    typeof r.offsetFor === 'function'
      ? Number((r.offsetFor as (p: string) => number)(`${side}-${align}`))
      : h.offset;
  const p = resolvePhysicalSide(side, rtl);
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
}


/** Measures how far the panel overflows the boundary on one side. */
function measureOverflow(h: H, box: PopoverBox, side: Side, extra: number) {
  const { b, pad, width, height } = box;
  const p = placeOnSide(h, box, side);
  return p.vertical
    ? Math.max(
        b.top + pad + extra - p.y,
        p.y + height - (b.bottom - pad - extra),
      )
    : Math.max(
        b.left + pad + extra - p.x,
        p.x + width - (b.right - pad - extra),
      );
}


/** Picks the first side that fits, falling back to the least overflow. */
function resolveSide(h: H, box: PopoverBox, rawSide: Side): Side {
  const r = rec(h);
  const prev = lastPlacement.get(h)?.split('-')[0];
  const fallbacks = Array.isArray(r.fallbackPlacements)
    ? (r.fallbackPlacements as string[]).map((s) => s.split('-')[0] as Side)
    : [OPP[rawSide]];
  const candidates: Side[] =
    h.flip === false ? [rawSide] : [rawSide, ...fallbacks];
  if (candidates.length < 2) return candidates[0]!;
  const over = (c: Side, extra: number) => measureOverflow(h, box, c, extra);
  const hyst = prev && prev !== rawSide ? 8 : 0;
  const fit = candidates.find((c, i) => over(c, i === 0 ? hyst : 0) <= 0);
  return (
    fit ?? candidates.reduce((best, c) => (over(c, 0) < over(best, 0) ? c : best))
  );
}


/** Shifts the panel along the anchor edge to stay inside the boundary. */
function shiftIntoBoundary(
  h: H,
  box: PopoverBox,
  p: { x: number; y: number; vertical: boolean },
): { x: number; y: number } {
  const { a, b, pad, width, height } = box;
  let { x, y } = p;
  if (h.shift === false) return { x, y };
  const lo = p.vertical ? b.left + pad : b.top + pad;
  const hi = p.vertical ? b.right - pad - width : b.bottom - pad - height;
  const clampTo = (v: number, min: number, max: number) =>
    max < min ? min : Math.min(max, Math.max(min, v));
  let cur = clampTo(p.vertical ? x : y, lo, hi);
  if (rec(h).sticky !== 'always') {
    const keep = Math.min(8, p.vertical ? a.width : a.height);
    const size = p.vertical ? width : height;
    const s = p.vertical ? a.left : a.top;
    const e = p.vertical ? a.right : a.bottom;
    cur = clampTo(cur, s - size + keep, e - keep);
  }
  if (p.vertical) x = cur;
  else y = cur;
  return { x, y };
}


/** Computes the arrow offset along the panel edge. */
function computeArrowOffset(
  h: H,
  box: PopoverBox,
  vertical: boolean,
  x: number,
  y: number,
): number {
  const { a, width, height } = box;
  const r = rec(h);
  const arrowSize = num(r.arrowSize, 8);
  const arrowPad = num(r.arrowPadding, 8);
  const span = vertical ? width : height;
  const center = vertical ? a.left + a.width / 2 - x : a.top + a.height / 2 - y;
  return Math.min(
    Math.max(center - arrowSize / 2, arrowPad),
    Math.max(arrowPad, span - arrowPad - arrowSize),
  );
}


export function compute(h: H, anchor: HTMLElement, panel: HTMLElement) {
  const r = rec(h);
  const [rawSide, align = 'center'] = h.placement.split('-') as [Side, string?];
  const box: PopoverBox = {
    a: anchor.getBoundingClientRect(),
    width: h.geometry.width,
    height: panel.getBoundingClientRect().height,
    b: boundary(h),
    pad: num(r.collisionPadding, 8),
    rtl: h.ownerDocument.defaultView?.getComputedStyle(h).direction === 'rtl',
    align,
    cross: num(r.crossOffset, 0),
  };
  const side = resolveSide(h, box, rawSide);
  const p = placeOnSide(h, box, side);
  const { x, y } = shiftIntoBoundary(h, box, p);
  const arrow = computeArrowOffset(h, box, p.vertical, x, y);
  return { x, y, width: box.width, side, align, arrow, phys: p.phys };
}
