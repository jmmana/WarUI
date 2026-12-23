/** What every marker needs: the types, the plain circle and the test for further options. */
import { nothing, svg, type TemplateResult } from 'lit';
import type { ResolvedSeries } from './line-chart-core-types.js';

export interface LineMarkerStyle {
  shape?: string;
  size?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  visible?: boolean;
}
export interface LineMarkerContext {
  seriesId: string;
  index: number;
  category: string;
  value: number;
  datum: unknown;
}
/** Result of a `render` callback: a path in the unit box, or an image url. */
export interface LineMarkerRender {
  path?: string;
  href?: string;
  size?: number;
}
export interface LineMarkerPos {
  seriesId: string;
  index: number;
  x: number;
  y: number;
  r: number;
  color: string;
  shape: string;
  fill: string;
  stroke: string | undefined;
  strokeWidth: number | undefined;
  visible: boolean;
}

/** The key of one point in the selection. */
export const lineChartPointKey = (seriesId: string, index: number): string =>
  `${seriesId}|${index}`;

export interface RenderMarkerInput {
  shape: string;
  symbols?: Record<string, string>;
  custom?: LineMarkerRender | undefined;
  cx: number;
  cy: number;
  size: number;
  fill: string;
  stroke?: string | undefined;
  strokeWidth?: number | undefined;
  opacity?: number | undefined;
  kind: string;
  mode: string;
  seriesId: string;
  index: number;
  selected: boolean;
  anim: string | undefined;
  /** Replaces the `marker` class, for legend icons. */
  cls?: string;
}

/** The attributes every marker element carries, built-in circle or not. */
export function getMarkerAttributes(m: RenderMarkerInput) {
  return {
    cls: `${m.cls ?? 'marker'}${m.selected ? ' selected' : ''}`,
    kind: m.kind,
    mode: m.mode,
    sid: m.seriesId,
    idx: m.index,
    sel: m.selected ? 'true' : nothing,
    anim: m.anim && m.anim !== 'none' ? m.anim : nothing,
  };
}

/** A round marker, the only shape drawn without the marker options. */
export function renderCircleMarker(m: RenderMarkerInput): TemplateResult {
  const common = getMarkerAttributes(m);
  return svg`<circle class=${common.cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} cx=${m.cx} cy=${m.cy} r=${m.size / 2} fill=${m.fill} stroke=${m.stroke ?? nothing} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></circle>`;
}

/** Whether the options of a series ask for more than plain circles. */
export function isMarkerStyled(
  mk: Partial<ResolvedSeries['markers']>,
): boolean {
  return (
    (mk.shape ?? 'circle') !== 'circle' ||
    Boolean(
      mk.symbols ||
      mk.style ||
      mk.render ||
      mk.sizeField ||
      mk.highContrast ||
      mk.cycle,
    )
  );
}

/** Whether a record sets the look of its own marker. */
export function hasRecordMarker(datum: unknown): boolean {
  return Boolean((datum as { marker?: unknown } | null | undefined)?.marker);
}
