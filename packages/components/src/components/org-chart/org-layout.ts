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
  if (o.radial) return radialize(placed, all, levels, o);
  return { placed, width, height };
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

export type WarOrgChartPaper = 'a4' | 'a3' | 'letter' | 'legal';

/** Paper sizes in CSS pixels at 96 dpi, portrait. */
const PAPER: Record<WarOrgChartPaper, [number, number]> = {
  a4: [794, 1123],
  a3: [1123, 1587],
  letter: [816, 1056],
  legal: [816, 1344],
};

export interface WarOrgChartPage {
  column: number;
  row: number;
  /** Chart area printed on this page. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Splits a chart of `width` by `height` pixels over pages. Neighbouring pages
 * overlap by `overlap` pixels so a printed poster can be aligned; with
 * `fit` the whole chart goes on one page.
 */
export function printPages(
  chart: { width: number; height: number },
  options: {
    paper?: WarOrgChartPaper;
    landscape?: boolean;
    margin?: number;
    overlap?: number;
    fit?: boolean;
  } = {},
): WarOrgChartPage[] {
  const [short, long] = PAPER[options.paper ?? 'a4'];
  const margin = options.margin ?? 24;
  const overlap = options.overlap ?? 16;
  const pageWidth = (options.landscape === false ? short : long) - margin * 2;
  const pageHeight = (options.landscape === false ? long : short) - margin * 2;
  if (options.fit)
    return [
      {
        column: 0,
        row: 0,
        x: 0,
        y: 0,
        width: chart.width,
        height: chart.height,
      },
    ];
  const stepX = Math.max(1, pageWidth - overlap);
  const stepY = Math.max(1, pageHeight - overlap);
  const columns = Math.max(1, Math.ceil((chart.width - overlap) / stepX));
  const rows = Math.max(1, Math.ceil((chart.height - overlap) / stepY));
  const pages: WarOrgChartPage[] = [];
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1)
      pages.push({
        column,
        row,
        x: column * stepX,
        y: row * stepY,
        width: Math.min(pageWidth, chart.width - column * stepX),
        height: Math.min(pageHeight, chart.height - row * stepY),
      });
  return pages;
}

/**
 * Size of a node for its labels: vertical writing swaps the axes, and taller
 * line heights add room so text is never clipped.
 */
export function warOrgChartLabelBox(
  lines: string[],
  mode: 'horizontal' | 'vertical',
  lineHeight: number,
  base: { width: number; height: number },
  maxLines = 4,
): { width: number; height: number } {
  const factor = Math.max(1, lineHeight);
  const shown = Math.max(1, Math.min(lines.length, maxLines));
  const longest = Math.max(...lines.slice(0, shown).map((l) => l.length), 1);
  if (mode === 'vertical')
    return {
      width: Math.max(Math.min(base.width, 80), shown * 14 * factor + 22),
      height: Math.min(260, Math.max(base.height, longest * 7 + 24)),
    };
  return {
    width: base.width,
    height: Math.max(base.height, shown * 14 * factor + 20),
  };
}
