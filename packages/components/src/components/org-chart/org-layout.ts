import type { WarOrgChartNode } from './org-tree.js';

export type WarOrgChartOrientation =
  'top-down' | 'bottom-up' | 'start-end' | 'end-start';
export type WarOrgChartChildLayout = 'row' | 'stack';
export type WarOrgChartParentAlign = 'center' | 'start';

export interface WarOrgChartPlaced {
  node: WarOrgChartNode;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Drawn in a vertical list under its parent. */
  stacked: boolean;
}

export interface OrgLayoutOptions {
  orientation: WarOrgChartOrientation;
  rtl: boolean;
  siblingGap: number;
  levelGap: number;
  childLayout: WarOrgChartChildLayout;
  overrides: Record<string, WarOrgChartChildLayout>;
  parentAlign: WarOrgChartParentAlign;
  size: (node: WarOrgChartNode) => { width: number; height: number };
  kids: (node: WarOrgChartNode) => WarOrgChartNode[];
  padding: number;
}

export interface OrgLayout {
  placed: WarOrgChartPlaced[];
  width: number;
  height: number;
}

interface Slot {
  node: WarOrgChartNode;
  cross: number;
  depth: number;
  span: number;
  centre: number;
  size: { width: number; height: number };
  kids: Slot[];
  offset: number;
  stacked: boolean;
  level: number;
}

const INDENT = 24;
const STACK_GAP = 10;

/** Tidy tree layout with parents centred over their children. */
export function layoutOrgChart(
  roots: WarOrgChartNode[],
  o: OrgLayoutOptions,
): OrgLayout {
  const vertical =
    o.orientation === 'top-down' || o.orientation === 'bottom-up';
  const cross = (s: { width: number; height: number }) =>
    vertical ? s.width : s.height;
  const along = (s: { width: number; height: number }) =>
    vertical ? s.height : s.width;
  const levels: number[] = [];
  const all: Slot[] = [];
  const build = (node: WarOrgChartNode, level: number): Slot => {
    const size = o.size(node);
    const kids = o.kids(node);
    const mode = o.overrides[node.key] ?? o.childLayout;
    const stacked =
      vertical &&
      mode === 'stack' &&
      kids.length > 0 &&
      kids.every((k) => o.kids(k).length === 0);
    const slot: Slot = {
      node,
      cross: 0,
      depth: 0,
      span: cross(size),
      centre: cross(size) / 2,
      size,
      kids: [],
      offset: 0,
      stacked: false,
      level,
    };
    all.push(slot);
    levels[level] = Math.max(levels[level] ?? 0, along(size));
    slot.kids = kids.map((k) => build(k, level + 1));
    if (stacked) {
      for (const kid of slot.kids) kid.stacked = true;
      slot.span = Math.max(
        slot.span,
        INDENT + Math.max(...slot.kids.map((k) => k.span)),
      );
    } else if (slot.kids.length) {
      let cursor = 0;
      for (const kid of slot.kids) {
        kid.offset = cursor;
        cursor += kid.span + o.siblingGap;
      }
      const total = cursor - o.siblingGap;
      const first = slot.kids[0]!;
      const last = slot.kids.at(-1)!;
      const middle =
        o.parentAlign === 'start'
          ? first.offset + first.centre
          : (first.offset + first.centre + last.offset + last.centre) / 2;
      const left = middle - cross(size) / 2;
      const shift = left < 0 ? -left : 0;
      for (const kid of slot.kids) kid.offset += shift;
      slot.centre = middle + shift;
      slot.span = Math.max(total + shift, slot.centre + cross(size) / 2);
    }
    return slot;
  };
  const tops = roots.map((r) => build(r, 0));
  const starts: number[] = [];
  let at = 0;
  for (const top of tops) {
    top.offset = at;
    at += top.span + o.siblingGap;
  }
  const totalCross = Math.max(0, at - o.siblingGap);
  levels.forEach((_, i) => {
    starts[i] = i === 0 ? 0 : starts[i - 1]! + levels[i - 1]! + o.levelGap;
  });
  const assign = (slot: Slot, base: number): void => {
    const own = slot.stacked
      ? base + INDENT
      : base + slot.centre - cross(slot.size) / 2;
    slot.cross = own;
    slot.depth = starts[slot.level]!;
    if (slot.stacked) return;
    if (slot.kids[0]?.stacked) {
      let y = slot.depth + along(slot.size) + STACK_GAP;
      for (const kid of slot.kids) {
        kid.cross = base + INDENT;
        kid.depth = y;
        y += along(kid.size) + STACK_GAP;
      }
      return;
    }
    for (const kid of slot.kids) assign(kid, base + kid.offset);
  };
  for (const top of tops) assign(top, top.offset);
  let extent = 0;
  for (const slot of all)
    extent = Math.max(extent, slot.depth + along(slot.size));
  const width = (vertical ? totalCross : extent) + o.padding * 2;
  const height = (vertical ? extent : totalCross) + o.padding * 2;
  const flipX = vertical ? o.rtl : (o.orientation === 'end-start') !== o.rtl;
  const flipY = o.orientation === 'bottom-up';
  const placed = all.map((slot): WarOrgChartPlaced => {
    const w = slot.size.width;
    const h = slot.size.height;
    let x = o.padding + (vertical ? slot.cross : slot.depth);
    let y = o.padding + (vertical ? slot.depth : slot.cross);
    if (flipX) x = width - x - w;
    if (flipY) y = height - y - h;
    return {
      node: slot.node,
      x,
      y,
      width: w,
      height: h,
      stacked: slot.stacked,
    };
  });
  return { placed, width, height };
}

/** Path of the connector between a parent and one child. */
export function connectorPath(
  from: WarOrgChartPlaced,
  to: WarOrgChartPlaced,
  style: 'elbow' | 'straight' | 'curve',
  orientation: WarOrgChartOrientation,
  rtl: boolean,
): string {
  const vertical = orientation === 'top-down' || orientation === 'bottom-up';
  const f = (n: number) => Math.round(n * 10) / 10;
  if (to.stacked) {
    const ax = rtl ? from.x + from.width - 12 : from.x + 12;
    const bx = rtl ? to.x + to.width : to.x;
    const cy = to.y + to.height / 2;
    return `M${f(ax)} ${f(from.y + from.height)}V${f(cy)}H${f(bx)}`;
  }
  let a: [number, number];
  let b: [number, number];
  if (vertical) {
    const down = to.y > from.y;
    a = [from.x + from.width / 2, down ? from.y + from.height : from.y];
    b = [to.x + to.width / 2, down ? to.y : to.y + to.height];
  } else {
    const right = to.x > from.x;
    a = [right ? from.x + from.width : from.x, from.y + from.height / 2];
    b = [right ? to.x : to.x + to.width, to.y + to.height / 2];
  }
  const [ax, ay] = a.map(f) as [number, number];
  const [bx, by] = b.map(f) as [number, number];
  if (style === 'straight') return `M${ax} ${ay}L${bx} ${by}`;
  if (vertical) {
    const mid = f((ay + by) / 2);
    return style === 'curve'
      ? `M${ax} ${ay}C${ax} ${mid} ${bx} ${mid} ${bx} ${by}`
      : `M${ax} ${ay}V${mid}H${bx}V${by}`;
  }
  const mid = f((ax + bx) / 2);
  return style === 'curve'
    ? `M${ax} ${ay}C${mid} ${ay} ${mid} ${by} ${bx} ${by}`
    : `M${ax} ${ay}H${mid}V${by}H${bx}`;
}
