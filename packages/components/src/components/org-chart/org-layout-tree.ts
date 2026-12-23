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
  /** Place the levels on rings around the root instead of in rows. */
  radial?: boolean;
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
/** Positions a non-stacked node's children sequentially and centers the parent slot over them. */
function alignSlotChildren(slot: Slot, o: OrgLayoutOptions, size: { width: number; height: number }, cross: (s: { width: number; height: number }) => number, stacked: boolean): void {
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
}

/** Recursively constructs measurement slots for a subtree, collecting level depths. */
function buildLayoutSlot(node: WarOrgChartNode, level: number, o: OrgLayoutOptions, all: Slot[], levels: number[], vertical: boolean, cross: (s: { width: number; height: number }) => number, along: (s: { width: number; height: number }) => number): Slot {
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
    slot.kids = kids.map((k) => buildLayoutSlot(k, level + 1, o, all, levels, vertical, cross, along));
  alignSlotChildren(slot, o, size, cross, stacked);
  return slot;
}

/** Assigns final cross and depth coordinates recursively from aligned slot offsets. */
function assignSlotCoords(slot: Slot, base: number, starts: number[], cross: (s: { width: number; height: number }) => number, along: (s: { width: number; height: number }) => number): void {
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
    for (const kid of slot.kids) assignSlotCoords(kid, base + kid.offset, starts, cross, along);
}

/** Converts laid-out tree slots into final placed card rectangles (Cartesian or radial). */
function finalizePlacedLayout(all: Slot[], levels: number[], o: OrgLayoutOptions, width: number, height: number, vertical: boolean): OrgLayout {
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
  if (o.radial) return radialize(placed, all, levels, o);
  return { placed, width, height };
}



/** Executes layoutOrgChart. */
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
  const tops = roots.map((r) => buildLayoutSlot(r, 0, o, all, levels, vertical, cross, along));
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
  for (const top of tops) assignSlotCoords(top, top.offset, starts, cross, along);
  let extent = 0;
  for (const slot of all) extent = Math.max(extent, slot.depth + along(slot.size));
  const width = (vertical ? totalCross : extent) + o.padding * 2;
  const height = (vertical ? extent : totalCross) + o.padding * 2;
  return finalizePlacedLayout(all, levels, o, width, height, vertical);
}

/** Moves a laid-out tree onto rings: the level is the radius, the cross position is the angle. */
function radialize(
  placed: WarOrgChartPlaced[],
  slots: Slot[],
  levels: number[],
  o: OrgLayoutOptions,
): OrgLayout {
  const vertical =
    o.orientation === 'top-down' || o.orientation === 'bottom-up';
  const centre = (p: WarOrgChartPlaced): number =>
    vertical ? p.x + p.width / 2 : p.y + p.height / 2;
  const crossStart = Math.min(...placed.map(centre));
  const crossEnd = Math.max(...placed.map(centre));
  const spread = Math.max(1, crossEnd - crossStart);
  const ring =
    Math.max(...placed.map((p) => Math.max(p.width, p.height))) + o.levelGap;
  const depth = levels.length - 1;
  const radius = Math.max(0, depth) * ring;
  const size = (radius + ring / 2) * 2 + o.padding * 2;
  const mid = size / 2;
  const moved = placed.map((p, i) => {
    const level = slots[i]!.level;
    const angle =
      ((centre(p) - crossStart) / spread) *
      (Math.PI * 2 * (1 - 1 / (placed.length + 1)));
    const r = level * ring;
    return {
      ...p,
      stacked: false,
      x: mid + r * Math.cos(angle) - p.width / 2,
      y: mid + r * Math.sin(angle) - p.height / 2,
    };
  });
  return { placed: moved, width: size, height: size };
}

/** Path of the connector between a parent and one child. */
