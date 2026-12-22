/** Comparison trails, annotations and crosshair of the scatter chart. */
import { svg, type SVGTemplateResult } from 'lit';
import { field, toNumber } from '../../chart-kit/chart-element.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';
import type { ScatterChartHost } from '../scatter-host.js';
import type { Frame } from '../scatter-types.js';

/** Arrows from the previous coordinates of every point to the current ones. */
export function renderCompareTrails(host: ScatterChartHost, marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
  if (!host.compareData) return [];
  const trails = host.compareData.flatMap((raw) => {
    const name = field(raw, host.keyField) as string;
    const now = marks.find((m) => m.label === name);
    const x = toNumber(field(raw, host.xField));
    const y = toNumber(field(raw, host.yField));
    if (!now || x === null || y === null) return [];
    return [
      svg`<g part="before" aria-hidden="true"><line x1=${f.x.to(x)} y1=${f.y.to(y)} x2=${f.x.to(now.x!)} y2=${f.y.to(now.y!)} style="stroke:var(--war-color-on-surface)" marker-end="url(#${host.uid}-arrow)"></line>
            <circle cx=${f.x.to(x)} cy=${f.y.to(y)} r=${host.radius} style="fill:none;stroke:${now.color}"></circle></g>`,
    ];
  });
  return [
    svg`<marker id="${host.uid}-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" style="fill:var(--war-color-on-surface)"></path></marker>`,
    ...trails,
  ];
}

/** A short leader line and a note for every annotation. */
export function renderAnnotations(host: ScatterChartHost, f: Frame): SVGTemplateResult[] {
  return (host.annotations ?? []).map(
    (a) =>
      svg`<g part="annotation"><line class="grid-line" x1=${f.x.to(a.x)} y1=${f.y.to(a.y)} x2=${f.x.to(a.x) + 24} y2=${f.y.to(a.y) - 24}></line>
            <text x=${f.x.to(a.x) + 26} y=${f.y.to(a.y) - 26}>${a.text}</text></g>`,
  );
}

/** Lines through the pointer with the values under it. */
export function renderCrosshair(host: ScatterChartHost, f: Frame): SVGTemplateResult[] {
  const cursor = host.crosshair && host.cursor;
  if (!cursor) return [];
  const { left, right, top, bottom } = f;
  return [
    svg`<g part="crosshair" aria-hidden="true" style="pointer-events:none"><line class="grid-line" x1=${cursor[0]} x2=${cursor[0]} y1=${top} y2=${bottom}></line><line class="grid-line" x1=${left} x2=${right} y1=${cursor[1]} y2=${cursor[1]}></line><text x=${cursor[0] + 4} y=${top + 10}>${host.formatX(f.x.from(cursor[0]))}</text><text x=${right - 4} y=${cursor[1] - 4} text-anchor="end">${host.formatValue(Math.round(f.y.from(cursor[1]) * 100) / 100)}</text></g>`,
  ];
}
