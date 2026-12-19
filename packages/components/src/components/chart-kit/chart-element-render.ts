import { html, nothing, svg } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { renderLegend } from '../bar-chart/bar-chart-legend.js';
import type { WarChartMark } from './chart-types.js';
import type { ChartBox } from './chart-element-types.js';
import type { ChartElementHost } from './chart-element-host.js';
import type { WarChartElement } from './chart-element.js';

/** Executes tooltipContent for WarChartElement. */
export function tooltipContent(host: ChartElementHost, mark: WarChartMark): unknown {
  if (host.tooltipFormat) return host.tooltipFormat(mark);
  return html`<span
      class="swatch"
      style=${cssomStyle({ background: mark.color })}
    ></span>
    <strong>${mark.series ? `${mark.series} · ` : ''}${mark.label}</strong>
    <div>
      <bdi>${host.formatValue(mark.value)}</bdi>${
        mark.percent === undefined
          ? nothing
          : html` · <bdi>${host.formatPercent(mark.percent)}</bdi>`
      }${host.delta(mark)}
    </div>`;
}

/** Executes renderTooltip for WarChartElement. */
export function renderTooltip(host: ChartElementHost) {
  const tip = host.tip;
  const mark = tip && host.marks.find((m) => m.key === tip.key);
  if (!tip || !mark || host.noTooltip) return nothing;
  return html`<div
    class="tooltip ${tip.pinned ? 'pinned' : ''}"
    part="tooltip"
    role="tooltip"
    style=${cssomStyle({ left: `${tip.x}px`, top: `${tip.y}px` })}
  >
    ${host.tooltipContent(mark)}
  </div>`;
}

/** Executes renderTable for WarChartElement. */
export function renderTable(host: ChartElementHost) {
  const open = host.table === 'visible' || host.tableOpen;
  const { header, rows } = host.getTableData();
  return html`${
      host.table === 'toggle'
        ? html`<button
            type="button"
            part="table-toggle"
            aria-expanded=${open}
            @click=${() => (host.tableOpen = !host.tableOpen)}
          >
            ${open ? host.text.hideTable : host.text.showTable}
          </button>`
        : nothing
    }
    <table class=${open ? '' : 'sr-only'} part="table">
      <caption class="sr-only">
        ${host.label || host.heading || host.text.chart}
      </caption>
      <thead>
        <tr>
          ${header.map((h) => html`<th scope="col">${h}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.slice(0, 500).map(
          (row) =>
            html`<tr
              class=${host.selected.includes(row.key) ? 'selected' : ''}
            >
              <th scope="row"><bdi>${row.category}</bdi></th>
              ${row.values.map(
                (v, i) =>
                  html`<td>
                    <bdi
                      >${v === null ? '–' : header[i + 1] === host.text.share ? host.formatPercent(v) : host.formatValue(v)}</bdi
                    >
                  </td>`,
              )}
            </tr>`,
        )}
      </tbody>
    </table>`;
}

/** Executes renderState for WarChartElement. */
export function renderState(host: ChartElementHost, kind: 'loading' | 'error' | 'empty') {
  const text = host.text;
  return html`<div
    class="state"
    part="state ${kind}"
    style=${cssomStyle({ 'min-block-size': `${host.height}px` })}
    role=${kind === 'error' ? 'alert' : 'status'}
  >
    <slot name=${kind}>
      ${kind === 'loading' ? html`<span class="spinner" aria-hidden="true"></span>` : nothing}
      <span
        >${
          kind === 'error'
            ? host.error || text.error
            : kind === 'loading'
              ? text.loading
              : host.emptyText || text.empty
        }</span
      >
      ${
        kind === 'error' && host.source
          ? html`<button type="button" @click=${() => void host.reload()}>
              ${text.retry}
            </button>`
          : nothing
      }
    </slot>
  </div>`;
}

/** Executes plotBox for WarChartElement. */
export function plotBox(host: ChartElementHost): ChartBox {
  const side = host.legend === 'start' || host.legend === 'end';
  const available = host.measured || 360;
  const width =
    host.width ?? Math.max(120, side ? available * 0.65 : available);
  return { width: Math.round(width), height: host.height };
}

/** Executes hasNoData for WarChartElement. */
export function hasNoData(host: ChartElementHost): boolean {
  return !host.marks.some((m) => Number.isFinite(m.value));
}

/** Renders the chart header, slots, and drilldown breadcrumb navigation. */
function renderChartHeader(host: ChartElementHost, text: ChartElementHost['text']) {
  return html`${host.heading || host.subheading
    ? html`<div part="header">
        <p class="title" part="title">${host.heading}</p>
        <p class="subtitle head" part="subtitle">${host.subheading}</p>
      </div>`
    : nothing}
    <slot name="header"></slot>
    <slot name="toolbar"></slot>
    ${host.drillPath.length
      ? html`<nav class="crumbs" part="breadcrumb">
          <button type="button" @click=${() => host.drillUp()}>${text.back}</button>
          <span>${[text.all, ...host.drillPath].join(' / ')}</span>
        </nav>`
      : nothing}`;
}

/** Renders the chart SVG plot area, center slot, tooltip, and legend. */
function renderChartPlotBody(host: ChartElementHost, box: { width: number; height: number }, name: string, marks: WarChartMark[], entries: ReturnType<ChartElementHost['legendEntries']>) {
  return html`<div class="body ${host.legend}">
    <div class="plot" part="plot">
      <svg
        class=${host.noAnimation ? '' : 'entering'}
        part="svg"
        width=${box.width}
        height=${box.height}
        viewBox="0 0 ${box.width} ${box.height}"
        style=${cssomStyle({ '--war-chart-duration': `${host.duration}ms`, '--war-chart-stagger': `${host.stagger}ms` })}
        role="group"
        aria-label="${name}, ${host.countText(marks.length)}"
        aria-describedby=${host.description ? 'description' : nothing}
        @pointerover=${(e: Event) => host.over(e)}
        @pointerleave=${() => host.out()}
        @focusin=${(e: Event) => host.focused(e)}
        @focusout=${() => host.out()}
        @click=${(e: MouseEvent) => host.press(e)}
        @keydown=${(e: KeyboardEvent) => host.key(e)}
        @contextmenu=${(e: Event) => { const mark = host.markFrom(e); if (mark) host.menu(e, mark); }}
      >
        ${host.defs(marks)} ${host.draw(marks, box)}
      </svg>
      <slot name="center"></slot>
      ${host.renderTooltip()}
    </div>
    ${host.legend === 'none' || !entries.length
      ? nothing
      : renderLegend(
          entries,
          {
            title: undefined,
            toggle: !host.noLegendToggle,
            orientation: host.legend === 'start' || host.legend === 'end' ? 'vertical' : 'horizontal',
            overflow: entries.length > 12 ? 'scroll' : undefined,
            formatter: host.legendFormat,
          },
          {
            select: (i) => host.toggleItem(host.entryKey(entries[i]!)),
            highlight: (i) => (host.active = i === undefined ? '' : host.entryKey(entries[i]!)),
          },
        )}
  </div>`;
}

/** Renders the frame playback controls when animated frames are configured. */
function renderChartPlayer(host: ChartElementHost, text: ChartElementHost['text']) {
  if (!host.frames?.length) return nothing;
  return html`<div class="player" part="player">
    <button type="button" @click=${() => (host.playing ? host.pause() : host.play())}>
      ${host.playing ? text.pause : text.play}
    </button>
    <input
      type="range"
      min="0"
      max=${host.frames.length - 1}
      .value=${String(host.frame)}
      aria-label=${text.frame}
      aria-valuetext=${host.frames[host.frame]?.label ?? ''}
      @input=${(e: Event) => host.showFrame(Number((e.target as HTMLInputElement).value))}
    />
    <output>${host.frames[host.frame]?.label}</output>
  </div>`;
}

/** Executes render for WarChartElement. */
export function render(host: ChartElementHost) {
  const text = host.text;
  const state = host.loading || host.sourceState === 'loading' ? 'loading' : host.error || host.failure || host.sourceState === 'error' ? 'error' : host.hasNoData() ? 'empty' : '';
  const box = host.plotBox();
  const name = host.label || host.heading || text.chart;
  const marks = state ? [] : host.visible();
  const entries = host.legendEntries();
  return html`<figure
    class="head"
    part="chart"
    dir=${host.getAttribute('dir') ?? nothing}
  >
    ${renderChartHeader(host, text)}
    ${
      state
        ? host.renderState(state)
        : renderChartPlotBody(host, box, name, marks, entries)
    }
    ${renderChartPlayer(host, text)}
    ${
      host.caption
        ? html`<figcaption class="caption" part="caption">
            ${host.caption}
          </figcaption>`
        : nothing
    }
    <slot name="footer"></slot>
    ${state ? nothing : host.renderTable()}
    <p class="sr-only" id="description">${host.description}</p>
    <p class="sr-only" role="status" aria-live="polite">
      ${host.announcement}
    </p>
    ${
      host.featureState
        ? html`<p class="feature" part="feature" role="status">
            ${
              host.featureState === 'loading'
                ? text.featureLoading
                : text.featureError
            }
          </p>`
        : nothing
    }
  </figure>`;
}
