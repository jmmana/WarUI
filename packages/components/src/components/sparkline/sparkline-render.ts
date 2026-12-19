import { html, nothing, svg } from 'lit';
import { shapePath, stats } from './sparkline-core.js';
import { PALETTE, SYMBOLS, live } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';
import type { WarSparkline } from './war-sparkline.js';

/** Computes usesCanvas for WarSparkline. */
export function usesCanvas(host: SparklineHost): boolean {
  const renderer = host.backend ?? host.renderer;
  return (
    renderer === 'canvas' ||
    (renderer === 'auto' && host.metrics.drawn > host.autoThreshold)
  );
}

/** Executes paint for WarSparkline. */
export function paint(host: SparklineHost): void {
  const canvas = host.renderRoot.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context || typeof Path2D !== 'function') return;
  const view = host.ownerDocument.defaultView!;
  const ratio = view.devicePixelRatio || 1;
  canvas.width = Math.round(host.boxWidth * ratio);
  canvas.height = Math.round(host.boxHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const probe = host.renderRoot.querySelector<HTMLElement>('.probe')!;
  const cache = new Map<string, string>();
  const resolve = (color: string) => {
    let found = cache.get(color);
    if (!found) {
      probe.style.color = color;
      cache.set(color, (found = view.getComputedStyle(probe).color));
    }
    return found;
  };
  const styles = view.getComputedStyle(host);
  const width =
    parseFloat(styles.getPropertyValue('--war-sparkline-stroke-width')) ||
    1.5;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  for (const shape of host.scene.shapes) {
    const path = new Path2D(shape.d);
    if (shape.fill) {
      context.globalAlpha =
        shape.part === 'area' ? 0.2 : shape.part === 'band' ? 0.18 : 1;
      context.fillStyle = resolve(shape.fill);
      context.fill(path);
    }
    if (shape.stroke) {
      context.globalAlpha = 1;
      context.strokeStyle = resolve(shape.stroke);
      context.lineWidth = shape.width ?? width;
      context.setLineDash(
        shape.dash ? shape.dash.split(/[\s,]+/).map(Number) : [],
      );
      context.stroke(path);
    }
  }
}

/** Executes renderShapes for WarSparkline. */
export function renderShapes(host: SparklineHost) {
  return host.scene.shapes.map(
    (s) =>
      svg`<path part=${s.part} d=${s.d} fill=${s.fill ?? 'none'} stroke=${s.stroke ?? 'none'}
        style=${[
          s.width === undefined ? '' : `stroke-width:${s.width}px`,
          s.dash ? `stroke-dasharray:${s.dash}` : '',
        ]
          .filter(Boolean)
          .join(';')}
        data-index=${s.index ?? nothing}
        data-testid=${s.index === undefined ? nothing : `point-${s.index}`}
        ?data-active=${s.index !== undefined && s.index === host.activeIndex}></path>`,
  );
}

/** Executes renderActive for WarSparkline. */
export function renderActive(host: SparklineHost) {
  const index = host.activeIndex;
  if (index < 0) return nothing;
  return host.scene.positions.map((map) => {
    const at = map.get(index);
    if (!at) return nothing;
    const x = host.crosshair === 'x' || host.crosshair === 'both';
    const y = host.crosshair === 'y' || host.crosshair === 'both';
    return svg`${x ? svg`<path part="crosshair" d=${`M${at.x} 0V${host.boxHeight}`} stroke="var(--war-color-border)"></path>` : nothing}${
      y
        ? svg`<path part="crosshair" d=${`M0 ${at.y}H${host.boxWidth}`} stroke="var(--war-color-border)"></path>`
        : nothing
    }<path part="active-marker" d=${shapePath(host.markerShape, at.x, at.y, 3)}></path>`;
  });
}

/** Executes labelFor for WarSparkline. */
export function labelFor(host: SparklineHost, edge: 'start' | 'end') {
  const own = edge === 'start' ? host.startLabel : host.endLabel;
  if (!own && !host.showLabels) return nothing;
  const points = host.model[0]?.points ?? [];
  const point = edge === 'start' ? points[0] : points.at(-1);
  const full = own || host.formatValue(point?.y ?? null);
  const limit = host.labelMaxLength;
  const short =
    limit > 0 && full.length > limit
      ? `${full.slice(0, Math.max(1, limit - 1))}…`
      : full;
  return html`<span
    part="label"
    class="label ${host.labelWrap ? 'wrap' : ''}"
    dir=${host.labelDir || (host.autoDetectDir ? 'auto' : nothing)}
    title=${short === full ? nothing : full}
    >${short}</span
  >`;
}

/** Executes renderTrend for WarSparkline. */
export function renderTrend(host: SparklineHost) {
  if (!host.showTrend) return nothing;
  const info = stats(host.model[0]?.all ?? [], host.trendFrom);
  if (!info) return nothing;
  const direction = host.trendDirection(info.delta);
  const set = host.trendSymbols ?? SYMBOLS[host.symbolSet] ?? SYMBOLS.arrows;
  let symbol = set[direction === 'up' ? 0 : direction === 'down' ? 1 : 2];
  if (host.direction === 'rtl')
    symbol = symbol.replace(/[▶↗↘→]/, (c) =>
      c === '▶' ? '◀' : c === '↗' ? '↖' : c === '↘' ? '↙' : '←',
    );
  const sign = info.delta > 0 ? '+' : '';
  return html`<span
    part="trend"
    data-trend=${direction}
    style="color:${host.trendColor(info.delta)}"
    ><span aria-hidden="true"
      >${host.trendDisplay === 'delta' ? '' : symbol}</span
    >
    <bdi
      >${
        host.trendDisplay === 'arrow'
          ? ''
          : `${sign}${host.formatValue(info.delta)}`
      }</bdi
    ><span class="sr">${host.text[direction]}</span></span
  >`;
}

/** Executes render for WarSparkline. */
export function render(host: SparklineHost) {
  const text = host.text;
  const problem = host.visible ? host.problem() : '';
  const name = host.label || text.sparkline;
  const series = host.model.map((s) => s.name).filter(Boolean);
  const description = [
    host.description,
    host.summary ? host.summaryText() : '',
    series.join(', '),
    problem
      ? problem === 'invalid'
        ? host.error || text.error
        : text.empty
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  const canvas = host.usesCanvas;
  const legend = [
    ...(host.bands ?? []).map((b, i) => ({
      label: b.label,
      color: b.color ?? PALETTE[(i + 2) % PALETTE.length]!,
    })),
    ...host.thresholdList().map((t) => ({
      label: t.label,
      color: t.color ?? 'var(--war-color-warning)',
    })),
  ].filter((item) => item.label);
  return html`
    <div class="row">
      <slot name="start"></slot>
      ${host.labelFor('start')}
      <div
        part="plot"
        role=${host.decorative ? 'presentation' : 'img'}
        aria-hidden=${host.decorative ? 'true' : nothing}
        aria-label=${host.decorative ? nothing : name}
        aria-describedby=${
          host.decorative || !description ? nothing : `${host.uid}-d`
        }
        ?hidden=${host.tableView}
        data-war-state=${problem || 'ready'}
        @pointermove=${host.onMove}
        @pointerdown=${host.onDown}
        @pointerup=${host.onUp}
        @pointercancel=${host.onUp}
        @pointerleave=${(event: PointerEvent) => {
          if (event.pointerType !== 'touch') host.leave('pointer');
        }}
        @click=${host.onClick}
      >
        <svg
          viewBox="0 0 ${host.boxWidth} ${host.boxHeight}"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <g part="data">${canvas ? nothing : host.renderShapes()}</g>
          <g>${host.renderActive()}</g>
        </svg>
        ${
          canvas
            ? html`<canvas aria-hidden="true"></canvas
                ><span class="probe" hidden></span>`
            : nothing
        }
        ${
          problem
            ? html`<span part="empty" data-cause=${problem}>
                <slot name="empty"
                  >${
                    host.emptyTemplate ??
                    (problem === 'invalid'
                      ? host.error || text.error
                      : host.empty || text.empty)
                  }</slot
                >
              </span>`
            : !host.visible && host.placeholder
              ? html`<span part="empty">${host.placeholder}</span>`
              : nothing
        }
      </div>
      ${host.tableView ? host.renderFeature('table') : nothing}
      ${host.labelFor('end')} ${host.renderTrend()}
      <slot name="end"></slot>
    </div>
    ${
      host.showBandLegend && legend.length && host.boxWidth >= 60
        ? html`<ul part="legend">
            ${legend.map(
              (item) =>
                html`<li>
                  <span class="swatch" style="background:${item.color}"></span
                  >${item.label}
                </li>`,
            )}
          </ul>`
        : nothing
    }
    ${
      host.tableToggle
        ? html`<button
            type="button"
            aria-pressed=${host.tableView}
            @click=${() => host.showTable(!host.tableView)}
          >
            ${host.tableView ? text.chart : text.table}
          </button>`
        : nothing
    }
    ${
      host.sonify
        ? html`<button type="button" part="play" @click=${() => host.play()}>
              ▶ <span class="sr">Play</span></button
            ><button type="button" part="stop" @click=${() => host.stop()}>
              ■ <span class="sr">Stop</span>
            </button>`
        : nothing
    }
    <span class="sr" id="${host.uid}-d">${description}</span>
    <span class="sr" aria-live="polite" part="announcer"
      >${host.announcement}</span
    >
    ${
      host.tip
        ? html`<div part="tooltip" role="tooltip">
            <span class="tip">${host.tip.text}</span
            ><slot name="tooltip"></slot>
          </div>`
        : nothing
    }
  `;
}
