/** Constraint regions, export flags, level of detail, keyboard connect and basic labels (A11 / A02 / A03 / A05 gaps). */
import { pointAlongPolyline } from './label-text.js';

type Box = { x: number; y: number; width: number; height: number };
type Pt = { x: number; y: number };

/** A11-F16/F17 constraint region (rectangle or polygon) with flags. */
export interface DiagramConstraintRegion {
  id: string;
  rect?: Box;
  polygon?: readonly Pt[];
  flags: {
    readOnly?: boolean;
    noDrop?: boolean;
    keepInside?: boolean;
    keepOut?: boolean;
  };
  /** Element ids bound to the region for keepInside. */
  assigned?: readonly string[];
}
function inPoly(p: Pt, poly: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!,
      b = poly[j]!;
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
}
const corners = (b: Box): Pt[] => [
  { x: b.x, y: b.y },
  { x: b.x + b.width, y: b.y },
  { x: b.x + b.width, y: b.y + b.height },
  { x: b.x, y: b.y + b.height },
];
export function diagramRegionContains(
  r: DiagramConstraintRegion,
  p: Pt,
): boolean {
  if (r.polygon) return inPoly(p, r.polygon);
  return (
    !!r.rect &&
    p.x >= r.rect.x &&
    p.x <= r.rect.x + r.rect.width &&
    p.y >= r.rect.y &&
    p.y <= r.rect.y + r.rect.height
  );
}
const wholly = (r: DiagramConstraintRegion, b: Box) =>
  corners(b).every((c) => diagramRegionContains(r, c));
const touches = (r: DiagramConstraintRegion, b: Box) =>
  corners(b).some((c) => diagramRegionContains(r, c)) ||
  diagramRegionContains(r, { x: b.x + b.width / 2, y: b.y + b.height / 2 });

export const diagramRegions = {
  add: (
    list: readonly DiagramConstraintRegion[],
    r: DiagramConstraintRegion,
  ) => [...list, r],
  remove: (list: readonly DiagramConstraintRegion[], id: string) =>
    list.filter((r) => r.id !== id),
};
/** Can this element be edited? Read-only regions lock elements inside them. */
export const diagramRegionCanEdit = (
  regions: readonly DiagramConstraintRegion[],
  box: Box,
): boolean => !regions.some((r) => r.flags.readOnly && wholly(r, box));
/** Can a new element be dropped here? */
export const diagramRegionCanDrop = (
  regions: readonly DiagramConstraintRegion[],
  box: Box,
): boolean =>
  !regions.some(
    (r) =>
      (r.flags.readOnly || r.flags.noDrop || r.flags.keepOut) &&
      touches(r, box),
  );
/** Check a move of an element and say why it is refused. */
export function diagramRegionCheckMove(
  regions: readonly DiagramConstraintRegion[],
  id: string,
  next: Box,
): { ok: boolean; reason: string } {
  for (const r of regions) {
    if (r.flags.keepInside && r.assigned?.includes(id) && !wholly(r, next))
      return { ok: false, reason: `keepInside:${r.id}` };
    if (r.flags.keepOut && touches(r, next))
      return { ok: false, reason: `keepOut:${r.id}` };
    if (r.flags.readOnly && touches(r, next) && !r.assigned?.includes(id))
      return { ok: false, reason: `readOnly:${r.id}` };
  }
  return { ok: true, reason: '' };
}

/** A11-F26 layers filtered by exportable / printable flags. */
export function diagramLayersForOutput<
  L extends { id: string; exportable?: boolean; printable?: boolean },
>(
  layers: readonly L[],
  target: 'export' | 'print',
  include?: readonly string[],
): string[] {
  return layers
    .filter((l) =>
      include
        ? include.includes(l.id)
        : target === 'export'
          ? l.exportable !== false
          : l.printable !== false,
    )
    .map((l) => l.id);
}

/** A02-F26 level of detail by zoom. */
export function diagramLevelOfDetail(
  zoom: number,
  opts: {
    thresholds?: { medium: number; low: number };
    renderShadows?: boolean;
    templateZoomThreshold?: number;
  } = {},
) {
  const t = opts.thresholds ?? { medium: 0.6, low: 0.25 };
  const level = zoom < t.low ? 'low' : zoom < t.medium ? 'medium' : 'full';
  return {
    level,
    shadows: level === 'full' && opts.renderShadows !== false,
    icons: level !== 'low',
    templates: zoom >= (opts.templateZoomThreshold ?? 0.5),
    labels: level !== 'low',
  };
}

/** A03-F14 keyboard-only connect mode. */
export interface DiagramKeyConnect {
  mode: 'idle' | 'choose-target';
  source: string | null;
  focus: string | null;
  created: { from: string; to: string }[];
}
export const diagramKeyConnectInitial = (
  focus: string | null = null,
): DiagramKeyConnect => ({ mode: 'idle', source: null, focus, created: [] });
export function diagramKeyConnectStep(
  s: DiagramKeyConnect,
  key: string,
  order: readonly string[],
  connectKey = 'c',
): DiagramKeyConnect {
  const i = s.focus ? order.indexOf(s.focus) : -1;
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown')
    return { ...s, focus: order[(i + 1) % order.length] ?? null };
  if (key === 'ArrowLeft' || key === 'ArrowUp')
    return {
      ...s,
      focus: order[(i - 1 + order.length) % order.length] ?? null,
    };
  if (key === connectKey && s.mode === 'idle' && s.focus)
    return { ...s, mode: 'choose-target', source: s.focus };
  if (key === 'Escape') return { ...s, mode: 'idle', source: null };
  if (
    key === 'Enter' &&
    s.mode === 'choose-target' &&
    s.source &&
    s.focus &&
    s.focus !== s.source
  ) {
    return {
      ...s,
      mode: 'idle',
      source: null,
      created: [...s.created, { from: s.source, to: s.focus }],
    };
  }
  return s;
}

/** A05-F01 single node label box with alignment. */
export function diagramNodeLabelPosition(
  node: Box,
  text: string,
  opts: {
    fontSize?: number;
    align?: 'start' | 'center' | 'end';
    valign?: 'top' | 'middle' | 'bottom';
    padding?: number;
  } = {},
) {
  const fs = opts.fontSize ?? 14,
    pad = opts.padding ?? 8;
  const width = Math.min(node.width - pad * 2, text.length * fs * 0.55);
  const align = opts.align ?? 'center',
    valign = opts.valign ?? 'middle';
  const x =
    align === 'start'
      ? node.x + pad
      : align === 'end'
        ? node.x + node.width - pad - width
        : node.x + (node.width - width) / 2;
  const y =
    valign === 'top'
      ? node.y + pad
      : valign === 'bottom'
        ? node.y + node.height - pad - fs
        : node.y + (node.height - fs) / 2;
  return { x, y, width, height: fs, anchor: align, baseline: valign };
}
/** A05-F02 / F04 edge labels at start, middle and end of a route; text stays upright. */
export interface DiagramEdgeLabelSpec {
  id: string;
  text: string;
  position: 'source' | 'middle' | 'target' | number;
  offset?: number;
}
export function diagramEdgeLabels(
  route: readonly Pt[],
  labels: readonly DiagramEdgeLabelSpec[],
) {
  return labels.map((l) => {
    const t =
      l.position === 'source'
        ? 0.1
        : l.position === 'target'
          ? 0.9
          : l.position === 'middle'
            ? 0.5
            : l.position;
    const p = pointAlongPolyline(route, t);
    const a = (p.angle * Math.PI) / 180;
    const off = l.offset ?? 0;
    const flipped = p.angle > 90 || p.angle < -90 ? p.angle + 180 : p.angle;
    const rotation = ((((flipped + 180) % 360) + 360) % 360) - 180;
    return {
      id: l.id,
      text: l.text,
      x: p.x - Math.sin(a) * off,
      y: p.y + Math.cos(a) * off,
      rotation,
    };
  });
}
/** Update one label by id. */
export const diagramUpdateLabel = (
  labels: readonly DiagramEdgeLabelSpec[],
  id: string,
  patch: Partial<DiagramEdgeLabelSpec>,
) => labels.map((l) => (l.id === id ? { ...l, ...patch } : l));
