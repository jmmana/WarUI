import { LEGEND_HEIGHT } from './line-chart-constants.js';
import {
  LINE_CHART_HC_SHAPES,
  lineChartMergeMarker,
  lineChartPointKey,
  lineChartPointMarker,
  lineChartRenderMarker,
} from './line-chart-markers.js';
import type { LineChartHost } from './line-chart-host.js';
import {
  type LinePoint,
  type ResolvedSeries,
  dashArray,
  readField,
  runs,
  seriesPath,
  toNumber,
  valueStops,
} from './line-chart-core.js';
import { type TemplateResult, html, nothing, svg } from 'lit';
import {
  getAccessibleName,
  getLiveText,
  getXLabel,
  getYLabel,
} from './line-chart-labels.js';
import { getDomain, getStackTops } from './line-chart-points.js';
import { keyed } from 'lit/directives/keyed.js';
import { lineChartDecimate } from './line-chart-decimate.js';
import { renderHover } from './line-chart-selection.js';
import { resolveSecondAxis } from './line-chart-plot.js';
import {
  renderLegend,
  renderTable,
  renderTooltip,
} from './line-chart-legend.js';
import {
  renderGridLines,
  resolvePlotBox,
  renderSourceState,
} from './line-chart-plot.js';

/** Render for the line chart. */
export function render(chart: LineChartHost): TemplateResult {
  const W = chart.chartWidth;
  const showLegend = chart.legendVisible && chart.resolved.series.length > 0;
  const H = chart.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
  const domain = getDomain(chart);
  const cats = chart.resolved.categories;
  const n = cats.length;
  const rot = chart.xAxis?.labels?.rotation ?? 0;
  const yTexts = domain.ticks.map((t, i) => getYLabel(chart, t, i, domain));
  const xTexts = cats.map((c, i) => getXLabel(chart, c, i));
  const yLen = Math.max(0, ...yTexts.map((t) => t.length));
  const xLen = Math.max(0, ...xTexts.map((t) => t.length));
  const { left, top, pw, ph } = resolvePlotBox(chart, {
    W,
    H,
    yLen,
    xLen,
    rot,
  });
  const edge = chart.xAxis?.placement === 'edge';
  const xAt = (i: number) =>
    edge
      ? n > 1
        ? left + (i * pw) / (n - 1)
        : left + pw / 2
      : left + ((i + 0.5) * pw) / Math.max(1, n);
  const yAt = (v: number) =>
    top + ((domain.max - v) / (domain.max - domain.min)) * ph;

  const yGrid = { visible: true, ...chart.yAxis?.grid };
  const xGrid = { visible: false, ...chart.xAxis?.grid };
  const gridY = yGrid.visible
    ? renderGridLines(chart, 'y', domain.ticks.map(yAt), yGrid, chart.plot)
    : nothing;
  const gridX = xGrid.visible
    ? renderGridLines(
        chart,
        'x',
        cats.map((_, i) => xAt(i)),
        xGrid,
        chart.plot,
      )
    : nothing;
  const above = yGrid.layer === 'above' || xGrid.layer === 'above';

  const slot = n ? pw / n : pw;
  const skip = rot === 0 ? Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot)) : 1;
  const activeIdx =
    chart.active !== undefined && chart.active < n ? chart.active : undefined;
  const interactive = chart.tooltipMode !== 'none' || chart.keyboard;
  const a11yOn = chart.accessibility?.enabled !== false;
  const name =
    getAccessibleName(chart) || chart.localize.message('lineChartNoName');
  const role = chart.accessibility?.role ?? (interactive ? 'group' : 'img');
  const visible = chart.resolved.series.filter((s) => s.visible);
  const live =
    activeIdx !== undefined ? getLiveText(chart, activeIdx, domain) : '';

  const { domain2, yAt2 } = resolveSecondAxis(chart, { top, ph, yAt });
  const tops = getStackTops(chart);
  const painted = [...chart.resolved.series].sort(
    (a, b) => a.zIndex - b.zIndex,
  );
  const fillOf = (s: ResolvedSeries, layer: 'below' | 'above') => {
    if (!s.visible) return nothing;
    const at = s.axis === 'y2' ? yAt2 : yAt;
    const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
    const topV = tops.get(s.id);
    const gid = `${chart.uid}-${s.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    const mk = (vals: readonly (number | null | undefined)[]) =>
      vals.map((v, i) =>
        v === null || v === undefined ? null : { x: xAt(i), y: at(v) },
      );
    const topPts = mk(s.points.map((p, i) => (topV ? topV[i] : p?.value)));
    const dim = chart.emphasized !== undefined && chart.emphasized !== s.id;
    const fills = chart.areaFeature;
    const parts: unknown[] = fills
      ? fills.fills(chart, s, layer, {
          mk,
          topPts,
          tops,
          gid,
          dom,
          at,
          top,
          ph,
        })
      : [];
    return parts.length
      ? svg`<g class="fill-group ${dim ? 'dimmed' : ''}" data-fill=${s.id} aria-hidden="true">${parts}</g>`
      : nothing;
  };
  const fillsBelow = painted.map((s) => fillOf(s, 'below'));
  const fillsAbove = painted.map((s) => fillOf(s, 'above'));
  chart.markPos = [];
  const mkRoot = chart.markers ?? {};
  const totalPts = visible.reduce((a, s) => a + s.points.length, 0);
  const canvasOn =
    mkRoot.renderer === 'canvas' ||
    (mkRoot.renderer === 'auto' && totalPts > (mkRoot.canvasThreshold ?? 2000));
  const lines = painted.map((s) => {
    if (!s.visible || s.noLine) return nothing;
    const at = s.axis === 'y2' ? yAt2 : yAt;
    const top1 = tops.get(s.id);
    const pts = s.points.map((p, i) => {
      const v = top1 ? top1[i] : (p?.value ?? null);
      return p && v !== null && v !== undefined
        ? { x: xAt(p.index), y: at(v) }
        : null;
    });
    const kept = s.decimate
      ? new Set(
          lineChartDecimate(
            pts.map((p) => (p ? p.y : null)),
            s.decimate,
          ),
        )
      : undefined;
    const shown = kept ? pts.filter((_, i) => kept.has(i)) : pts;
    const d = seriesPath(runs(shown, s.missing === 'connect'), s.curve, {
      tension: s.tension,
      clamp: s.clamp,
    });
    const st = s.stroke;
    const dash = dashArray(st.dash);
    const dim = chart.emphasized !== undefined && chart.emphasized !== s.id;
    const mk = s.markers;
    const valid = s.points.filter((p): p is LinePoint => !!p && p.raw !== null);
    const spacing = s.points.length > 1 ? pw / (s.points.length - 1) : pw;
    const sizes = mk.sizeField
      ? valid.map((p) => toNumber(readField(p.datum, mk.sizeField!)))
      : [];
    const sizeNums = sizes.filter((v): v is number => v !== null);
    const [sLo, sHi] = mk.sizeRange ?? [4, 16];
    const smin = Math.min(...sizeNums);
    const smax = Math.max(...sizeNums);
    const rawVals = valid.map((p) => p.raw!);
    const hl = mk.highlight;
    const lo = Math.min(...rawVals);
    const hi = Math.max(...rawVals);
    const marks = mk.visible
      ? valid.map((p, vi) => {
          const first = vi === 0;
          const last = vi === valid.length - 1;
          const isolated =
            s.points[p.index - 1]?.raw == null &&
            s.points[p.index + 1]?.raw == null;
          const special =
            (hl?.first && first) ||
            (hl?.last && last) ||
            (hl?.min && p.raw === lo) ||
            (hl?.max && p.raw === hi);
          const dense = !!mk.minSpacing && spacing < mk.minSpacing;
          if (dense && !special && !isolated) return nothing;
          let size = mk.size;
          const sv = sizes[vi];
          if (mk.sizeField && sv !== null && sv !== undefined)
            size =
              smax === smin
                ? sLo
                : sLo + ((sv - smin) / (smax - smin)) * (sHi - sLo);
          if (special) size *= hl?.scale ?? 1.6;
          const hc = !!mk.highContrast;
          if (hc) size = Math.max(size, 9);
          const cx = xAt(p.index);
          const cy = at(top1 ? (top1[p.index] ?? p.raw!) : p.raw!);
          const mctx = {
            seriesId: s.id,
            index: p.index,
            category: p.category,
            value: p.raw!,
            datum: p.datum,
          };
          const ov = lineChartMergeMarker(
            mk.style?.(mctx),
            lineChartPointMarker(p.datum),
          );
          const baseShape =
            hc && mk.shape === 'circle' && !mk.cycle
              ? LINE_CHART_HC_SHAPES[s.slot % LINE_CHART_HC_SHAPES.length]!
              : mk.shape;
          const shape = ov.shape ?? baseShape;
          size = ov.size ?? size;
          const fill = ov.fill ?? mk.fill ?? s.color;
          const stroke = ov.stroke ?? mk.stroke ?? undefined;
          const strokeWidth = ov.strokeWidth ?? (hc ? 2 : mk.strokeWidth);
          const isShown = ov.visible !== false;
          chart.markPos.push({
            seriesId: s.id,
            index: p.index,
            x: cx,
            y: cy,
            r: size / 2,
            color: s.color,
            shape,
            fill,
            stroke,
            strokeWidth,
            visible: isShown,
          });
          if (!isShown || canvasOn) return nothing;
          const kind = special
            ? 'highlight'
            : isolated && dense
              ? 'isolated'
              : 'normal';
          return lineChartRenderMarker({
            shape,
            symbols: mk.symbols,
            custom: mk.render?.(mctx),
            cx,
            cy,
            size,
            fill,
            stroke,
            strokeWidth,
            opacity: ov.opacity ?? mk.opacity,
            kind,
            mode: mk.mode,
            seriesId: s.id,
            index: p.index,
            selected: chart.selectedKeys.has(lineChartPointKey(s.id, p.index)),
            anim: mk.animation,
          });
        })
      : nothing;
    const flow = st.flow && chart.animated && !!dash;
    const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
    const vStops = valueStops(st, dom);
    const gid = `${chart.uid}-${s.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    const stops = vStops ?? st.gradient;
    const paint = stops ? `url(#${gid})` : s.color;
    const defs = stops
      ? svg`<defs><linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1=${vStops ? 0 : left} x2=${vStops ? 0 : left + pw} y1=${vStops ? top : 0} y2=${vStops ? top + ph : 0}>${stops.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient></defs>`
      : nothing;
    const stateStyle =
      chart.emphasized === s.id
        ? st.states?.emphasized
        : dim
          ? st.states?.dimmed
          : undefined;
    const width = stateStyle?.width ?? st.width;
    const opacity = stateStyle?.opacity ?? st.opacity;
    const clipId = `${gid}-clip`;
    const rangeLines = st.ranges?.length
      ? st.ranges.map((r, ri) => {
          const x0 = xAt(r.from);
          const x1 = xAt(r.to);
          const rd = dashArray(r.stroke.dash);
          return svg`<clipPath id=${`${clipId}-${ri}`}><rect x=${x0} y=${top} width=${Math.max(0, x1 - x0)} height=${ph}></rect></clipPath><path class="line range" part="line" d=${d} stroke=${r.stroke.color ?? s.color} stroke-width=${r.stroke.width ?? width ?? nothing} stroke-opacity=${r.stroke.opacity ?? nothing} stroke-dasharray=${rd || nothing} clip-path=${`url(#${clipId}-${ri})`} data-range=${ri}></path>`;
        })
      : nothing;
    const segs = st.segment
      ? s.points.flatMap((p, i) => {
          const q = s.points[i + 1];
          if (!p || !q || p.value === null || q.value === null) return [];
          const o = st.segment!(
            { index: p.index, value: p.value },
            { index: q.index, value: q.value },
          );
          const sd = dashArray(o?.dash ?? st.dash);
          return [
            svg`<line class="line segment" part="line" x1=${xAt(p.index)} y1=${at(p.value)} x2=${xAt(q.index)} y2=${at(q.value)} stroke=${o?.color ?? s.color} stroke-width=${o?.width ?? width ?? nothing} stroke-dasharray=${sd || nothing}></line>`,
          ];
        })
      : nothing;
    if (st.segment)
      return svg`<g class="series" data-series=${s.id} aria-hidden="true">${segs}${marks}</g>`;
    return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${chart.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} aria-hidden="true">
        <path class="line ${chart.animated && !flow ? 'draw' : ''} ${flow ? 'flow' : ''}" part="line" pathLength=${dash ? nothing : 1} d=${d} stroke=${paint} stroke-width=${width ?? nothing} stroke-opacity=${opacity ?? nothing} shape-rendering=${st.crisp ? 'crispEdges' : nothing} stroke-dasharray=${dash || nothing} stroke-dashoffset=${st.dashOffset ?? nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing} stroke-miterlimit=${st.miterLimit ?? nothing} data-curve=${s.curve} style=${`--war-linechart-duration:${chart.duration}ms`}></path>${rangeLines}${defs}${marks}</g>`;
  });

  const activeMarks =
    activeIdx === undefined
      ? nothing
      : svg`<g class="active" aria-hidden="true"><line class="crosshair" x1=${xAt(activeIdx)} x2=${xAt(activeIdx)} y1=${top} y2=${top + ph}></line>
          ${visible.map((s) => {
            const p = s.points[activeIdx];
            return p && p.value !== null
              ? renderHover(
                  chart,
                  s,
                  xAt(activeIdx),
                  (s.axis === 'y2' ? yAt2 : yAt)(
                    tops.get(s.id)?.[activeIdx] ?? p.value,
                  ),
                  activeIdx,
                )
              : nothing;
          })}</g>`;

  const showY = !visible.length || visible.some((s) => s.axis === 'y');
  const yAxis = !showY
    ? nothing
    : svg`<g class="axis axis-y" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left} y1=${top} y2=${top + ph}></line>
      ${domain.ticks.map((t, i) => svg`<text x=${left - 8} y=${yAt(t)} dy="0.35em" text-anchor="end">${yTexts[i]}</text>`)}</g>`;
  const yAxis2 = domain2
    ? svg`<g class="axis axis-y2" part="axis" aria-hidden="true" data-axis="y2">
      <line class="axis-line" x1=${left + pw} x2=${left + pw} y1=${top} y2=${top + ph}></line>
      ${domain2.ticks.map((t, i) => svg`<text x=${left + pw + 6} y=${yAt2(t)} dy="0.35em" text-anchor="start">${getYLabel(chart, t, i, domain2)}</text>`)}</g>`
    : nothing;
  const base = top + ph;
  const xAxis = svg`<g class="axis axis-x" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>
      ${cats.map((_, i) => {
        if (i % skip) return nothing;
        const x = xAt(i);
        const text = xTexts[i];
        if (!rot)
          return svg`<text x=${x} y=${base + 16} text-anchor="middle">${text}</text>`;
        const anchor = rot < 0 ? 'end' : 'start';
        return svg`<text x=${x} y=${base + 10} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${x} ${base + 10})`} data-rotation=${rot}>${text}</text>`;
      })}</g>`;

  const tip =
    activeIdx !== undefined && chart.tooltipMode === 'shared'
      ? renderTooltip(chart, activeIdx, domain, xAt(activeIdx), W)
      : nothing;

  return html`<div class="frame">
    ${keyed(
      chart.version,
      html`<svg
        part="svg"
        width=${W}
        height=${H}
        viewBox="0 0 ${W} ${H}"
        role=${a11yOn ? role : 'presentation'}
        aria-label=${a11yOn ? name : nothing}
        aria-hidden=${a11yOn ? nothing : 'true'}
        tabindex=${a11yOn && chart.keyboard ? '0' : nothing}
        @keydown=${chart.handleKey}
        @blur=${chart.handleLeave}
        @pointermove=${chart.handleMove}
        @click=${chart.handleClick}
        @pointerleave=${chart.handleLeave}
      >
        ${gridY}${gridX}${yAxis}${yAxis2}${xAxis}${fillsBelow}${lines}${fillsAbove}${above ? html`` : nothing}${activeMarks}
        <rect
          class="hit"
          x=${left}
          y=${top}
          width=${pw}
          height=${ph}
          aria-hidden="true"
        ></rect>
      </svg>`,
    )}
    ${
      canvasOn
        ? html`<canvas
            class="marker-canvas"
            part="marker-canvas"
            width=${W}
            height=${H}
            aria-hidden="true"
          ></canvas>`
        : nothing
    }
    ${renderSourceState(chart)} ${tip}
    ${showLegend ? renderLegend(chart) : nothing} ${renderTable(chart, domain)}
    <div class="sr-only" role="status" aria-live="polite">
      ${chart.keySeries ? chart.announcement : live}
    </div>
  </div>`;
}
