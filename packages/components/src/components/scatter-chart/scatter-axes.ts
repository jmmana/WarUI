import { svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { linePath } from '../sparkline/sparkline-core.js';
import { ellipse, fit, hull, mean, type XY } from './scatter-math.js';
import type { Frame } from './scatter-types.js';
import { quantile } from './scatter-constants.js';
import type { ScatterChartHost } from './scatter-host.js';
import type { WarScatterChart } from './war-scatter-chart.js';

/** Renders the x, primary y, and secondary y axis titles. */
function renderAxisTitles(host: ScatterChartHost, f: Frame, box: ChartBox, y2: Frame['y'] | null): SVGTemplateResult {
  return svg`
    <text x=${(f.left + f.right) / 2} y=${box.height - 3} text-anchor="middle">${host.xTitle}</text>
    ${
      host.writingMode === 'horizontal-tb'
        ? svg`<text transform="translate(11 ${(f.top + f.bottom) / 2}) rotate(-90)" text-anchor="middle">${host.yTitle}</text>`
        : svg`<text class="vertical-title" x="11" y=${(f.top + f.bottom) / 2} text-anchor="middle" dominant-baseline="central" style=${`writing-mode:${host.writingMode}`}>${host.yTitle}</text>`
    }
    <text transform="translate(${box.width - 4} ${(f.top + f.bottom) / 2}) rotate(-90)" text-anchor="middle">${y2 ? host.y2Title : ''}</text>
  `;
}

/** Renders axis-break zigzag markers and accessible descriptions along x or y axes. */
function renderAxisBreaks(host: ScatterChartHost, f: Frame): SVGTemplateResult[] {
  return host.axisBreaks.map((b) => {
      const vertical = b.axis === 'x';
      const at = (vertical ? f.x : f.y).to(b.from);
      const note = host.breakLabel
        .replace('{axis}', b.axis)
        .replace('{from}', host.formatValue(b.from))
        .replace('{to}', host.formatValue(b.to));
      return svg`<g part="axis-break" role="img" aria-label=${note}>
        <title>${note}</title>
        ${
          vertical
            ? svg`<path d="M${at - 4} ${f.bottom - 5}l8 -4M${at - 4} ${f.bottom + 1}l8 -4" style="stroke:var(--war-color-on-surface);fill:none"></path>`
            : svg`<path d="M${f.left - 5} ${at + 4}l8 -4M${f.left - 1} ${at + 4}l8 -4" style="stroke:var(--war-color-on-surface);fill:none"></path>`
        }</g>`;
    });
}

/** Executes axes for WarScatterChart. */
export function axes(host: ScatterChartHost, f: Frame, box: ChartBox, y2: Frame['y'] | null, y2Domain: XY,): SVGTemplateResult[] {
  const rtl = host.direction === 'rtl';
  const out: SVGTemplateResult[] = [];
  const line = (x1: number, y1: number, x2: number, y2_: number) =>
    svg`<line class="grid-line" x1=${x1} y1=${y1} x2=${x2} y2=${y2_}></line>`;
  const cut = (axis: 'x' | 'y', t: number) =>
    host.axisBreaks.some((b) => b.axis === axis && t > b.from && t < b.to);
  const xs = host.ticks(
    host.xType,
    f.xDomain,
    box.width < 360 ? 4 : 6,
  ).filter((t) => !cut('x', t));
  const ys = host.ticks(host.yType, f.yDomain, 5).filter((t) => !cut('y', t));
  if (host.bands)
    ys.forEach((tick, i) => {
      if (i % 2 || ys[i + 1] === undefined) return;
      const a = f.y.to(tick);
      const b = f.y.to(ys[i + 1]!);
      out.push(
        svg`<rect x=${f.left} y=${Math.min(a, b)} width=${f.right - f.left} height=${Math.abs(a - b)} style="fill:var(--war-chart-band-color, var(--war-color-border));opacity:0.25"></rect>`,
      );
    });
  const end = rtl ? 'start' : 'end';
  out.push(svg`<g part="axis">
    ${line(f.left, f.bottom, f.right, f.bottom)}
    ${line(f.left, f.top, f.left, f.bottom)}
    ${xs.map((t) => {
      const x = f.x.to(t);
      return svg`${host.noGrid ? '' : line(x, f.top, x, f.bottom)}<text x=${x} y=${f.bottom + 14} text-anchor="middle">${host.formatX(t)}</text>`;
    })}
    ${ys.map((t) => {
      const y = f.y.to(t);
      return svg`${host.noGrid ? '' : line(f.left, y, f.right, y)}<text x=${f.left - 4} y=${y + 4} text-anchor=${end}>${host.formatValue(t)}</text>`;
    })}
    ${
      y2
        ? host.ticks('linear', y2Domain, 5).map(
            (t) =>
              svg`<text x=${f.right + 4} y=${y2.to(t) + 4} text-anchor=${rtl ? 'end' : 'start'}>${host.formatValue(t)}</text>`,
          )
        : ''
    }
    ${renderAxisBreaks(host, f)}
    ${renderAxisTitles(host, f, box, y2)}
  </g>`);
  return out;
}

/** Renders per-series enclosures, connecting paths, and trend lines. */
function renderSeriesOverlays(host: ScatterChartHost, groups: Map<string, WarChartMark[]>, place: (pt: XY) => XY, out: SVGTemplateResult[]): void {
  for (const [, group] of groups) {
    const points = group.map((m): XY => [m.x!, m.y!]);
    const color = group[0]!.color;
    if (host.enclosure) {
      const ring = (
        host.enclosure === 'hull' ? hull(points) : ellipse(points)
      ).map(place);
      if (ring.length)
        out.push(
          svg`<path part="enclosure" d="${linePath(ring)}Z" style="fill:${color};fill-opacity:0.12;stroke:${color}"></path>`,
        );
    }
    if (host.connect) {
      const ordered = group.map((m): XY => place([m.x!, m.y!]));
      out.push(
        svg`<path part="path" d=${linePath(ordered)} style="fill:none;stroke:${color};stroke-width:1.5" marker-mid=${host.connect === 'arrow' ? `url(#${host.uid}-arrow)` : ''} marker-end=${host.connect === 'arrow' ? `url(#${host.uid}-arrow)` : ''}></path>`,
      );
    }
    const line = host.trend ? fit(points, host.trend) : null;
    if (line) {
      const xs = points.map((p) => p[0]);
      const low = Math.min(...xs);
      const step = (Math.max(...xs) - low) / 40;
      const curve = Array.from({ length: 41 }, (_, i) =>
        place([low + i * step, line.predict(low + i * step)]),
      );
      out.push(svg`<g part="trend"><path d=${linePath(curve)} style="fill:none;stroke:${color};stroke-width:2;stroke-dasharray:6 3"></path>
        <text x=${curve.at(-1)![0]} y=${curve.at(-1)![1] - 6} text-anchor="end">${line.equation}, R² ${line.r2.toFixed(2)}</text></g>`);
    }
  }
}

/** Renders horizontal and vertical reference lines with computed mean or median values. */
function renderReferenceLines(host: ScatterChartHost, marks: WarChartMark[], f: Frame, out: SVGTemplateResult[]): void {
  for (const reference of host.references ?? []) {
    const values = marks
      .map((m) => (reference.axis === 'x' ? m.x! : m.y!))
      .sort((a, b) => a - b);
    const value =
      reference.value === 'mean'
        ? mean(values)
        : reference.value === 'median'
          ? quantile(values, 0.5)
          : reference.value;
    const vertical = reference.axis === 'x';
    const at = vertical ? f.x.to(value) : f.y.to(value);
    const text = `${reference.label ?? reference.value} ${vertical ? host.formatX(value) : host.formatValue(value)}`;
    out.push(svg`<g part="reference">
      <line x1=${vertical ? at : f.left} x2=${vertical ? at : f.right} y1=${vertical ? f.top : at} y2=${vertical ? f.bottom : at} style="stroke:var(--war-color-danger);stroke-dasharray:4 4"></line>
      <text x=${vertical ? at + 4 : f.right - 4} y=${vertical ? f.top + 10 : at - 4} text-anchor=${vertical === (host.direction === 'ltr') ? 'start' : 'end'}>${text}</text></g>`);
  }
}

/** Executes overlays for WarScatterChart. */
export function overlays(host: ScatterChartHost, marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
  const out: SVGTemplateResult[] = [];
  const groups = new Map<string, WarChartMark[]>();
  for (const m of marks)
    groups.set(m.series ?? '', [...(groups.get(m.series ?? '') ?? []), m]);
  const place = ([x, y]: XY): XY => [f.x.to(x), f.y.to(y)];
  if (host.quadrants) {
    const { x, y, labels } = host.quadrants;
    const px = f.x.to(x);
    const py = f.y.to(y);
    const names = labels ?? ['', '', '', ''];
    out.push(svg`<g aria-hidden="true">
      <rect x=${px} y=${f.top} width=${Math.max(0, f.right - px)} height=${Math.max(0, py - f.top)} style="fill:var(--war-color-success);opacity:0.08"></rect>
      <rect x=${f.left} y=${py} width=${Math.max(0, px - f.left)} height=${Math.max(0, f.bottom - py)} style="fill:var(--war-color-danger);opacity:0.08"></rect>
      <line class="grid-line" x1=${px} x2=${px} y1=${f.top} y2=${f.bottom}></line>
      <line class="grid-line" x1=${f.left} x2=${f.right} y1=${py} y2=${py}></line>
      ${names.map(
        (name, i) =>
          svg`<text x=${i % 2 ? f.right - 4 : f.left + 4} y=${i < 2 ? f.top + 12 : f.bottom - 4} text-anchor=${(i % 2 === 1) === (host.direction === 'ltr') ? 'end' : 'start'}>${name}</text>`,
      )}</g>`);
  }
  renderSeriesOverlays(host, groups, place, out);
  renderReferenceLines(host, marks, f, out);
  return out;
}
