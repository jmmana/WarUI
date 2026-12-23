import type * as Density from './features/density.js';
import { svg, type SVGTemplateResult } from 'lit';
import { field, toNumber, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { linePath, shapePath } from '../sparkline/sparkline-core.js';
import { scale, withBreaks } from './scatter-math.js';
import type { Frame } from './scatter-types.js';
import { shapes } from './scatter-constants.js';
import type { ScatterChartHost } from './scatter-host.js';
import type { WarScatterChart } from './war-scatter-chart.js';

/** Computes the scatter plot frame, primary domains, and axis split between primary and secondary series. */
function computeScatterFrame(host: ScatterChartHost, marks: WarChartMark[], box: ChartBox) {
  const second = new Set(
    host.series?.filter((s) => s.secondAxis).map((s) => s.name),
  );
  const main = marks.filter((m) => !second.has(m.series ?? ''));
  const other = marks.filter((m) => second.has(m.series ?? ''));
  const left = host.yTitle ? 54 : 40;
  const right = box.width - (other.length ? 48 : host.marginals ? 40 : 12);
  const top = host.marginals ? 40 : 10;
  const bottom = box.height - (host.xTitle ? 36 : 22);
  const xDomain = host.domain(
    marks.map((m) => m.x!),
    host.xDomain,
    host.view?.x,
    host.xType,
  );
  const yDomain = host.domain(
    main.map((m) => m.y!),
    host.yDomain,
    host.view?.y,
    host.yType,
  );
  const f: Frame = {
    left,
    right,
    top,
    bottom,
    xDomain,
    yDomain,
    x: withBreaks(
      host.xType,
      xDomain,
      host.invertX ? [right, left] : [left, right],
      host.axisBreaks.filter((b) => b.axis === 'x'),
    ),
    y: withBreaks(
      host.yType,
      yDomain,
      host.invertY ? [top, bottom] : [bottom, top],
      host.axisBreaks.filter((b) => b.axis === 'y'),
    ),
  };
  host.frameBox = f;
  return { second, main, other, left, right, top, bottom, xDomain, yDomain, f };
}

/** Renders one scatter point mark with error bars, shape or image, outlier ring, and label. */
function renderScatterPointMark(host: ScatterChartHost, marks: WarChartMark[], m: WarChartMark, index: number, f: Frame, axis: Frame['y'], x: number, y: number, r: number, d: string, image: string | undefined, dx: number | null, dy: number | null, odd: string[], label: boolean): SVGTemplateResult {
      const bar = 'stroke:var(--war-color-on-surface);fill:none';
        return host.mark(
          m,
          index,
          svg`${dy ? svg`<path part="error" style=${bar} d="M${x} ${axis.to(m.y! - dy)}V${axis.to(m.y! + dy)}M${x - 4} ${axis.to(m.y! - dy)}h8M${x - 4} ${axis.to(m.y! + dy)}h8"></path>` : ''}
            ${dx ? svg`<path part="error" style=${bar} d="M${f.x.to(m.x! - dx)} ${y}H${f.x.to(m.x! + dx)}M${f.x.to(m.x! - dx)} ${y - 4}v8M${f.x.to(m.x! + dx)} ${y - 4}v8"></path>` : ''}
            ${
              image
                ? svg`<image class="shape" href=${image} x=${x - r * 2} y=${y - r * 2} width=${r * 4} height=${r * 4}></image>`
                : svg`<path class="shape" d=${d} style="fill:${host.fill(m, marks.indexOf(m))};fill-opacity:${host.pointOpacity}"></path>`
            }
            ${odd.includes(m.key) ? svg`<circle part="outlier" cx=${x} cy=${y} r=${r + 4} style="fill:none;stroke:var(--war-color-danger);stroke-width:2"></circle>` : ''}
            ${label ? svg`<text aria-hidden="true" x=${x + r + 3} y=${y - r}>${m.label}</text>` : ''}`,
        );
  }

/** Projects and renders a single scatter point with jitter, bubble sizing, and shape resolution. */
function renderScatterPoint(host: ScatterChartHost, marks: WarChartMark[], m: WarChartMark, index: number, f: Frame, second: Set<string>, y2: Frame['y'] | null, maxSize: number, names: string[], odd: string[], ranked: WarChartMark[]): SVGTemplateResult {
        const axis = second.has(m.series ?? '') && y2 ? y2 : f.y;
        // Golden-ratio offsets: spread out, yet the same on every render.
        const turn = index * 2.39996;
        const x = f.x.to(m.x!) + Math.cos(turn) * host.jitter;
        const y = axis.to(host.shownValue(m)) + Math.sin(turn) * host.jitter;
        // Area, not radius, follows the size value.
        const r =
          m.size === undefined
            ? host.radius
            : Math.max(
                3,
                Math.sqrt(m.size / (maxSize || 1)) * host.maxRadius,
              );
        const at = names.indexOf(m.series ?? '');
        const shape =
          host.shape === 'auto'
            ? (host.series?.find((s) => s.name === m.series)?.shape ??
              shapes[Math.max(0, at) % shapes.length]!)
            : host.shape;
        const d =
          shape === 'cross'
            ? `M${x - r} ${y - r / 3}h${(r * 2) / 3}v${(-r * 2) / 3}h${(r * 2) / 3}v${(r * 2) / 3}h${(r * 2) / 3}v${(r * 2) / 3}h${(-r * 2) / 3}v${(r * 2) / 3}h${(-r * 2) / 3}v${(-r * 2) / 3}h${(-r * 2) / 3}Z`
            : shapePath(shape, x, y, r);
        const image = host.imageField
          ? (field(m.raw, host.imageField) as string | undefined)
          : undefined;
        const dx = host.errorXField
          ? toNumber(field(m.raw, host.errorXField))
          : null;
        const dy = host.errorYField
          ? toNumber(field(m.raw, host.errorYField))
          : null;
        const label =
          host.pointLabels === 'all' ||
          (host.pointLabels === 'top' && ranked.includes(m)) ||
          (host.pointLabels === 'outliers' && odd.includes(m.key)) ||
          (host.pointLabels === 'selected' && host.selected.includes(m.key));
          return renderScatterPointMark(host, marks, m, index, f, axis, x, y, r, d, image, dx, dy, odd, label);
}

/** Renders level-of-detail counter, interactive crosshair, and brush selection path. */
function renderScatterChrome(host: ScatterChartHost, f: Frame, left: number, right: number, top: number, bottom: number, step: number, shown: WarChartMark[], marks: WarChartMark[]): SVGTemplateResult[] {
  return [
    ...(step > 1 ? [svg`<text x=${right} y=${top} text-anchor="end">${shown.length} / ${marks.length}</text>`] : []),
    ...(host.feature<typeof import('./features/overlays.js')>('overlays')?.renderCrosshair(host, f) ?? []),
    ...(host.band ? [svg`<path part="brush" d="${linePath(host.band)}Z" style="fill:var(--war-color-primary);fill-opacity:0.15;stroke:var(--war-color-primary);pointer-events:none"></path>`] : []),
  ];
}

/** Executes draw for WarScatterChart. */
export function renderScatterPlot(host: ScatterChartHost, marks: WarChartMark[], box: ChartBox,): SVGTemplateResult[] {
  const { second, main, other, left, right, top, bottom, xDomain, yDomain, f } = computeScatterFrame(host, marks, box);
  const y2Domain = host.domain(
    other.map((m) => m.y!),
    undefined,
    undefined,
    'linear',
  );
  const y2 = other.length ? scale('linear', y2Domain, [bottom, top]) : null;
  const maxSize = Math.max(0, ...marks.map((m) => m.size ?? 0));
  const names = [...new Set(host.marks.map((m) => m.series ?? ''))];
  const odd = host.outliers ? host.getOutliers() : [];
  const ranked = [...marks].sort((a, b) => b.y! - a.y!).slice(0, 3);
  // Level of detail: only the points in view count, so zooming in
  // brings back the points that an overview skipped.
  const inView = host.view
    ? marks.filter(
        (m) =>
          m.x! >= Math.min(...xDomain) &&
          m.x! <= Math.max(...xDomain) &&
          m.y! >= Math.min(...yDomain) &&
          m.y! <= Math.max(...yDomain),
      )
    : marks;
  const step = Math.max(1, Math.ceil(inView.length / host.maxPoints));
  host.detailStep = step;
  const shown = step > 1 ? inView.filter((_, i) => i % step === 0) : inView;
  const clip = `${host.uid}-clip`;
  const points = host.heatCells
    ? (host.feature<typeof Density>('density')?.renderHeat(host as unknown as WarScatterChart, marks, f) ?? [])
    : shown.map((m, index) => renderScatterPoint(host, marks, m, index, f, second, y2, maxSize, names, odd, ranked));
  const extra =
    host.feature<typeof import('./features/overlays.js')>('overlays');
  const before = extra?.renderCompareTrails(host, marks, f) ?? [];
  return [
    svg`<defs><clipPath id=${clip}><rect x=${left - 8} y=${top - 8} width=${right - left + 16} height=${bottom - top + 16}></rect></clipPath></defs>`,
    ...host.axes(f, box, y2, y2Domain),
    ...(host.marginals
      ? (host.feature<typeof Density>('density')?.histograms(marks, f) ?? [])
      : []),
    svg`<g clip-path="url(#${clip})">${host.overlays(main, f)}${before}${points}
      ${extra?.renderAnnotations(host, f) ?? []}</g>`,
    ...renderScatterChrome(host, f, left, right, top, bottom, step, shown, marks),
  ];
}

export { renderScatterPlot as draw };
