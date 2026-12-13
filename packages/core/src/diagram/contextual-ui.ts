/** Tooltips, context menus, toolbars, inspector, handles and overlay coordination (DIAG-A19). */
type Box = { x: number; y: number; width: number; height: number };
type Pt = { x: number; y: number };

/** F02 tooltip trigger and delays. */
export class DiagramTooltipController {
  state: 'hidden' | 'pending' | 'visible' = 'hidden';
  private timer: unknown = null;
  constructor(
    private readonly o: {
      trigger?: 'hover' | 'focus' | 'click' | 'manual';
      showDelay?: number;
      hideDelay?: number;
      set?: (f: () => void, ms: number) => unknown;
      clear?: (t: unknown) => void;
    } = {},
  ) {}
  private set(f: () => void, ms: number) {
    this.clearTimer();
    this.timer = (this.o.set ?? ((fn, m) => setTimeout(fn, m)))(f, ms);
  }
  private clearTimer() {
    if (this.timer !== null)
      (this.o.clear ?? ((t) => clearTimeout(t as number)))(this.timer);
    this.timer = null;
  }
  event(kind: 'enter' | 'leave' | 'focus' | 'blur' | 'click'): void {
    const t = this.o.trigger ?? 'hover';
    const open =
      (t === 'hover' && kind === 'enter') ||
      (t === 'focus' && kind === 'focus') ||
      (t === 'click' && kind === 'click');
    const close =
      (t === 'hover' && kind === 'leave') ||
      (t === 'focus' && kind === 'blur') ||
      (t === 'click' && kind === 'click' && this.state === 'visible');
    if (close) {
      this.state = this.state === 'pending' ? 'hidden' : this.state;
      this.set(() => {
        this.state = 'hidden';
      }, this.o.hideDelay ?? 100);
      return;
    }
    if (open) {
      this.state = 'pending';
      this.set(() => {
        this.state = 'visible';
      }, this.o.showDelay ?? 400);
    }
  }
  /** F06 pointer moved onto the tooltip: keep it open. */
  hoverTooltip() {
    this.clearTimer();
    if (this.state !== 'hidden') this.state = 'visible';
  }
  dismiss() {
    this.clearTimer();
    this.state = 'hidden';
  }
}
/** F03 placement with collision flipping and an arrow. */
export function diagramPopoverPlacement(
  target: Box,
  size: { width: number; height: number },
  bounds: { width: number; height: number },
  o: {
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    offset?: number;
  } = {},
) {
  const off = o.offset ?? 8,
    opposite = {
      top: 'bottom',
      bottom: 'top',
      left: 'right',
      right: 'left',
    } as const;
  const pos = (s: 'top' | 'right' | 'bottom' | 'left') => {
    const horiz = s === 'left' || s === 'right';
    const along = (start: number, len: number, mine: number) =>
      o.align === 'start'
        ? start
        : o.align === 'end'
          ? start + len - mine
          : start + (len - mine) / 2;
    return {
      x:
        s === 'left'
          ? target.x - size.width - off
          : s === 'right'
            ? target.x + target.width + off
            : along(target.x, target.width, size.width),
      y:
        s === 'top'
          ? target.y - size.height - off
          : s === 'bottom'
            ? target.y + target.height + off
            : along(target.y, target.height, size.height),
      side: s,
      horiz,
    };
  };
  const fits = (p: { x: number; y: number }) =>
    p.x >= 0 &&
    p.y >= 0 &&
    p.x + size.width <= bounds.width &&
    p.y + size.height <= bounds.height;
  let side = o.side ?? 'top',
    p = pos(side);
  const flipped = !fits(p) && fits(pos(opposite[side]));
  if (flipped) {
    side = opposite[side];
    p = pos(side);
  }
  const x = Math.min(Math.max(0, p.x), Math.max(0, bounds.width - size.width)),
    y = Math.min(Math.max(0, p.y), Math.max(0, bounds.height - size.height));
  return {
    x,
    y,
    side,
    flipped,
    arrow: {
      x: target.x + target.width / 2 - x,
      y: target.y + target.height / 2 - y,
    },
  };
}
/** F04, F11, F24 template with default fallback. */
export const diagramRenderWith = <T, C>(
  item: T,
  ctx: C,
  template: ((i: T, c: C) => string) | undefined,
  fallback: (i: T) => string,
) => (template ? template(item, ctx) : fallback(item));
/** F05 async tooltip content with loading state and cache. */
export class DiagramAsyncContent {
  private cache = new Map<string, string>();
  state: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  constructor(
    private readonly load: (key: string) => Promise<string>,
    private readonly cached = true,
  ) {}
  async get(key: string): Promise<string | null> {
    if (this.cached && this.cache.has(key)) {
      this.state = 'ready';
      return this.cache.get(key)!;
    }
    this.state = 'loading';
    try {
      const v = await this.load(key);
      if (this.cached) this.cache.set(key, v);
      this.state = 'ready';
      return v;
    } catch {
      this.state = 'error';
      return null;
    }
  }
}
/** F06 accessibility attributes for a tooltip. */
export const diagramTooltipA11y = (id: string, visible: boolean) => ({
  trigger: { 'aria-describedby': visible ? id : undefined },
  tooltip: { id, role: 'tooltip' },
  dismissOnEscape: true,
  hoverable: true,
});

/** F07-F11 context menu. */
export interface DiagramMenuItem {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  type?: 'item' | 'separator' | 'header' | 'checkbox';
  disabled?: boolean;
  checked?: boolean;
  children?: DiagramMenuItem[];
}
export type DiagramMenuTarget = 'canvas' | 'node' | 'edge';
export function diagramContextMenu(
  defs: Partial<Record<DiagramMenuTarget, DiagramMenuItem[]>>,
  target: DiagramMenuTarget,
  ctx: {
    selection: readonly string[];
    onOpening?: (e: {
      target: DiagramMenuTarget;
      items: DiagramMenuItem[];
      selection: readonly string[];
      cancel: boolean;
    }) => void;
  },
) {
  const e = {
    target,
    items: (defs[target] ?? []).map((i) => ({ ...i })),
    selection: ctx.selection,
    cancel: false,
  };
  ctx.onOpening?.(e);
  return e.cancel ? null : e.items;
}
/** F10 keyboard state: arrows move over enabled items, Right opens a submenu, Left closes, Enter activates, Esc closes. */
export interface DiagramMenuState {
  path: number[];
  open: boolean;
}
export function diagramMenuKey(
  items: readonly DiagramMenuItem[],
  s: DiagramMenuState,
  key: string,
): { state: DiagramMenuState; activate?: string } {
  const level = (path: number[]) =>
    path.reduce<DiagramMenuItem[]>((l, i) => l[i]?.children ?? [], [...items]);
  const list = level(s.path.slice(0, -1));
  const idx = s.path[s.path.length - 1] ?? 0;
  const enabled = (i: DiagramMenuItem) =>
    !i.disabled &&
    (i.type ?? 'item') !== 'separator' &&
    (i.type ?? 'item') !== 'header';
  const step = (dir: 1 | -1) => {
    for (let n = 1; n <= list.length; n++) {
      const j = (idx + dir * n + list.length * 2) % list.length;
      if (enabled(list[j]!)) return j;
    }
    return idx;
  };
  const path = (j: number) => [...s.path.slice(0, -1), j];
  if (key === 'ArrowDown') return { state: { ...s, path: path(step(1)) } };
  if (key === 'ArrowUp') return { state: { ...s, path: path(step(-1)) } };
  const cur = list[idx];
  if (key === 'ArrowRight' && cur?.children?.length)
    return {
      state: { ...s, path: [...s.path, level([...s.path]).findIndex(enabled)] },
    };
  if (key === 'ArrowLeft' && s.path.length > 1)
    return { state: { ...s, path: s.path.slice(0, -1) } };
  if ((key === 'Enter' || key === ' ') && cur && enabled(cur))
    return cur.children?.length
      ? { state: { ...s, path: [...s.path, 0] } }
      : { state: { ...s, open: false }, activate: cur.id };
  if (key === 'Escape')
    return s.path.length > 1
      ? { state: { ...s, path: s.path.slice(0, -1) } }
      : { state: { ...s, open: false } };
  return { state: s };
}
export const diagramMenuOpenKey = (e: { key: string; shiftKey?: boolean }) =>
  e.key === 'ContextMenu' || (e.key === 'F10' && !!e.shiftKey);

/** F12-F14 quick-action toolbar. */
export function diagramToolbarPosition(
  selection: Box,
  toolbar: { width: number; height: number },
  bounds: { width: number; height: number },
  o: {
    placement?: 'above' | 'below';
    gap?: number;
    hideWhileDragging?: boolean;
    dragging?: boolean;
  } = {},
) {
  if (o.dragging && o.hideWhileDragging) return null;
  const gap = o.gap ?? 8;
  const r = diagramPopoverPlacement(selection, toolbar, bounds, {
    side: o.placement === 'below' ? 'bottom' : 'top',
    offset: gap,
  });
  return { x: r.x, y: r.y, side: r.side };
}
export function diagramToolbarOverflow(
  items: readonly { id: string; width: number }[],
  available: number,
  overflowWidth = 32,
) {
  const total = items.reduce((a, i) => a + i.width, 0);
  if (total <= available)
    return { visible: items.map((i) => i.id), overflow: [] as string[] };
  let used = overflowWidth;
  const visible: string[] = [];
  for (const i of items) {
    if (used + i.width > available) break;
    used += i.width;
    visible.push(i.id);
  }
  return { visible, overflow: items.slice(visible.length).map((i) => i.id) };
}
/** F15-F17 inspector: schema fields, visibility, multi-edit with mixed values, commit. */
export interface InspectorField {
  name: string;
  label: string;
  editor: 'text' | 'number' | 'select' | 'checkbox' | 'color';
  min?: number;
  max?: number;
  options?: string[];
  visible?: (v: Record<string, unknown>) => boolean;
  section?: string;
}
export function diagramInspectorFields(
  schema: readonly InspectorField[],
  values: Record<string, unknown>,
) {
  return schema.filter((f) => !f.visible || f.visible(values));
}
export function diagramInspectorMixed(
  items: readonly Record<string, unknown>[],
  field: string,
): { mixed: boolean; value: unknown } {
  const vals = items.map((i) => i[field]);
  const first = vals[0];
  return vals.every((v) => JSON.stringify(v) === JSON.stringify(first))
    ? { mixed: false, value: first }
    : { mixed: true, value: undefined };
}
export function diagramInspectorCommit(
  items: readonly Record<string, unknown>[],
  patch: Record<string, unknown>,
  schema: readonly InspectorField[],
) {
  const errors: string[] = [];
  for (const [k, v] of Object.entries(patch)) {
    const f = schema.find((x) => x.name === k);
    if (f?.editor === 'number' && typeof v === 'number') {
      if (f.min !== undefined && v < f.min)
        errors.push(`${f.label} must be at least ${f.min}`);
      if (f.max !== undefined && v > f.max)
        errors.push(`${f.label} must be at most ${f.max}`);
    }
  }
  return errors.length
    ? { ok: false as const, errors }
    : {
        ok: true as const,
        label: `Edit ${Object.keys(patch).join(', ')}`,
        items: items.map((i) => ({ ...i, ...patch })),
      };
}
export function diagramInspectorSections(schema: readonly InspectorField[]) {
  const m = new Map<string, InspectorField[]>();
  for (const f of schema)
    (
      m.get(f.section ?? 'General') ??
      m.set(f.section ?? 'General', []).get(f.section ?? 'General')!
    ).push(f);
  return [...m].map(([title, fields]) => ({ title, fields }));
}
/** F19 adorner box with padding. */
export const diagramAdornerBox = (b: Box, padding = 4) => ({
  x: b.x - padding,
  y: b.y - padding,
  width: b.width + padding * 2,
  height: b.height + padding * 2,
});
/** F20 resize handles by mode, with size constraints. */
export function diagramResizeHandles(
  b: Box,
  mode: 'corners' | 'edges' | 'both' = 'both',
  size = 8,
) {
  const cx = b.x + b.width / 2,
    cy = b.y + b.height / 2,
    r = b.x + b.width,
    bt = b.y + b.height;
  const corners = [
      ['nw', b.x, b.y],
      ['ne', r, b.y],
      ['se', r, bt],
      ['sw', b.x, bt],
    ] as const,
    edges = [
      ['n', cx, b.y],
      ['e', r, cy],
      ['s', cx, bt],
      ['w', b.x, cy],
    ] as const;
  const list = [
    ...(mode !== 'edges' ? corners : []),
    ...(mode !== 'corners' ? edges : []),
  ];
  return list.map(([id, x, y]) => ({
    id,
    x: x - size / 2,
    y: y - size / 2,
    size,
  }));
}
export function diagramResizeBy(
  b: Box,
  handle: string,
  d: Pt,
  min = { width: 20, height: 20 },
  max = { width: Infinity, height: Infinity },
): Box {
  let { x, y, width, height } = b;
  if (handle.includes('e')) width += d.x;
  if (handle.includes('s')) height += d.y;
  if (handle.includes('w')) {
    x += d.x;
    width -= d.x;
  }
  if (handle.includes('n')) {
    y += d.y;
    height -= d.y;
  }
  const w = Math.min(max.width, Math.max(min.width, width)),
    h = Math.min(max.height, Math.max(min.height, height));
  if (handle.includes('w')) x += width - w;
  if (handle.includes('n')) y += height - h;
  return { x, y, width: w, height: h };
}
/** F21 rotation with angle snapping and live feedback. */
export function diagramRotationFromPointer(
  center: Pt,
  pointer: Pt,
  o: { snap?: number; shiftSnap?: boolean; shift?: boolean } = {},
) {
  let a =
    (Math.atan2(pointer.y - center.y, pointer.x - center.x) * 180) / Math.PI +
    90;
  a = ((a % 360) + 360) % 360;
  const step = o.snap ?? (o.shiftSnap && o.shift ? 15 : 0);
  if (step) a = (Math.round(a / step) * step) % 360;
  return { angle: a, label: `${Math.round(a)}°` };
}
/** F22 link handles. */
export function diagramEdgeHandles(route: readonly Pt[]) {
  return route.map((p, i) => ({
    ...p,
    kind:
      i === 0
        ? ('source' as const)
        : i === route.length - 1
          ? ('target' as const)
          : ('bend' as const),
    removable: i > 0 && i < route.length - 1,
  }));
}
export const diagramEdgeBend = {
  move: (r: readonly Pt[], i: number, p: Pt) =>
    r.map((q, j) => (j === i && j > 0 && j < r.length - 1 ? p : q)),
  add: (r: readonly Pt[], after: number, p: Pt) => [
    ...r.slice(0, after + 1),
    p,
    ...r.slice(after + 1),
  ],
  remove: (r: readonly Pt[], i: number) =>
    i > 0 && i < r.length - 1 ? r.filter((_, j) => j !== i) : [...r],
};
/** F23 connection handle positions on the four sides, and the "+" handle. */
export const diagramConnectionHandles = (b: Box) =>
  [
    { side: 'top', x: b.x + b.width / 2, y: b.y },
    { side: 'right', x: b.x + b.width, y: b.y + b.height / 2 },
    { side: 'bottom', x: b.x + b.width / 2, y: b.y + b.height },
    { side: 'left', x: b.x, y: b.y + b.height / 2 },
  ] as const;
/** F25 overlay coordination: stacking, concurrency, dismissal. */
export type DiagramOverlayKind = 'tooltip' | 'toolbar' | 'menu' | 'popover';
export class DiagramOverlayManager {
  private open: { kind: DiagramOverlayKind; id: string }[] = [];
  static readonly z: Record<DiagramOverlayKind, number> = {
    toolbar: 10,
    tooltip: 20,
    popover: 30,
    menu: 40,
  };
  show(kind: DiagramOverlayKind, id: string) {
    if (kind === 'menu' || kind === 'popover')
      this.open = this.open.filter(
        (o) => o.kind !== 'tooltip' && o.kind !== kind,
      );
    if (
      kind === 'tooltip' &&
      this.open.some((o) => o.kind === 'menu' || o.kind === 'popover')
    )
      return false;
    this.open = this.open.filter(
      (o) => !(o.kind === kind && kind === 'tooltip'),
    );
    this.open.push({ kind, id });
    return true;
  }
  hide(id: string) {
    this.open = this.open.filter((o) => o.id !== id);
  }
  escape() {
    const top = [...this.open].sort(
      (a, b) =>
        DiagramOverlayManager.z[b.kind] - DiagramOverlayManager.z[a.kind],
    )[0];
    if (top) this.hide(top.id);
    return top?.id ?? null;
  }
  get stack() {
    return [...this.open]
      .sort(
        (a, b) =>
          DiagramOverlayManager.z[a.kind] - DiagramOverlayManager.z[b.kind],
      )
      .map((o) => o.id);
  }
}
/** F26 touch adaptation. */
export const diagramTouchProfile = (pointer: 'mouse' | 'touch') =>
  pointer === 'touch'
    ? {
        longPressMs: 500,
        handleSize: 24,
        hitSlop: 12,
        tooltipOn: 'tap' as const,
        contextMenuOn: 'long-press' as const,
      }
    : {
        longPressMs: 0,
        handleSize: 8,
        hitSlop: 4,
        tooltipOn: 'hover' as const,
        contextMenuOn: 'right-click' as const,
      };
/** F27 strings and RTL mirroring. */
export function diagramContextText(
  key: string,
  locale: string,
  res: Record<string, Record<string, string>> = {},
  fallback: Record<string, string> = {},
) {
  const rtl = /^(ar|he|fa|ur)/.test(locale);
  return {
    text: res[locale]?.[key] ?? fallback[key] ?? key,
    dir: rtl ? ('rtl' as const) : ('ltr' as const),
    submenuSide: rtl ? ('left' as const) : ('right' as const),
    mirrorSide: (s: 'left' | 'right') =>
      rtl ? (s === 'left' ? 'right' : 'left') : s,
  };
}
