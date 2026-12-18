import { html, nothing, svg } from 'lit';
import { clamp } from './gauge-core.js';
import { guard } from 'lit/directives/guard.js';
import type { WarGaugeGeometry } from './gauge-geometry.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseReadout } from './gauge-base-readout.js';

/** Template and static keys of the gauge. */
export abstract class GaugeBaseRender extends GaugeBaseReadout {
  protected override render() {
    const host = getGaugeHost(this);
    const g = host.geometry();
    host.canvasDraw = this.activeRenderer === 'canvas';
    host.scene = [];
    host.view = g.view;
    const { min, max } = host.domain;
    const role = host.interactive ? 'slider' : 'meter';
    const focusable = (host.interactive || host.clickable) && !host.disabled;
    const { name, description } = this.resolveAccessibleText();
    const title = this.renderTitle();
    const style = this.computeCenterStyle(g);
    return html`<div
        part="base"
        role=${host.tableView ? nothing : host.clickable ? 'button' : role}
        tabindex=${focusable ? '0' : nothing}
        aria-label=${name}
        aria-description=${description || nothing}
        aria-valuemin=${host.clickable ? nothing : String(min)}
        aria-valuemax=${host.clickable ? nothing : String(max)}
        aria-valuenow=${
          host.clickable || host.value === null || host.loading
            ? nothing
            : String(clamp(host.value, min, max))
        }
        aria-valuetext=${host.clickable ? nothing : host.spoken()}
        aria-disabled=${host.disabled ? 'true' : nothing}
        aria-readonly=${host.interactive && host.readOnly ? 'true' : nothing}
        aria-busy=${host.loading ? 'true' : nothing}
        @keydown=${host.onKeyDown}
        @click=${() => host.activate()}
        @pointerenter=${() => (host.tip = true)}
        @pointerleave=${() => (host.tip = false)}
        @focus=${() => (host.tip = true)}
        @blur=${() => (host.tip = false)}
      >
        ${host.labelPosition === 'top' ? title : nothing}
        ${this.renderLegend('top')}
        ${host.tableView ? host.table() : this.renderPlot(g, title, style)}
        ${this.renderMinMax(g, min, max)}
        ${host.labelPosition === 'bottom' ? title : nothing}
        ${this.renderLegend('bottom')}
      </div>
      ${this.renderTooltip()} ${this.renderTableToggle()}
      <div class="sr" role="status" aria-live=${host.announcePoliteness}>
        ${host.announcement}
      </div>`;
  }

  private renderLegend(position: string) {
    const host = getGaugeHost(this);
    return host.showLegend && host.legendPosition === position
      ? host.legend()
      : nothing;
  }

  private renderMinMax(g: WarGaugeGeometry, min: number, max: number) {
    const host = getGaugeHost(this);
    return host.showMinMaxLabels
      ? html`<div part="minmax" dir=${g.linear ? nothing : 'ltr'}>
          <span>${host.minLabel || host.format(min)}</span
          ><span>${host.maxLabel || host.format(max)}</span>
        </div>`
      : nothing;
  }

  private renderTooltip() {
    const host = getGaugeHost(this);
    return host.showTooltip && host.tip && host.value !== null
      ? html`<div part="tooltip" role="tooltip">
          ${
            host.tooltipFormatter?.(host.value, host.valueText()) ??
            host.spoken()
          }<slot name="tooltip"></slot>
        </div>`
      : nothing;
  }

  private renderTableToggle() {
    const host = getGaugeHost(this);
    return host.tableToggle
      ? html`<button
          type="button"
          part="toggle"
          @click=${() => (host.tableView = !host.tableView)}
        >
          ${host.tableView ? host.text.showGauge : host.text.showTable}
        </button>`
      : nothing;
  }

  private resolveAccessibleText() {
    const host = getGaugeHost(this);
    const labelledby = this.getAttribute('aria-labelledby');
    const rootNode = this.getRootNode() as Document | ShadowRoot;
    const external = (ids_: string | null) =>
      (ids_ ?? '')
        .split(/\s+/)
        .map((id) => id && rootNode.getElementById?.(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ');
    const name =
      external(labelledby) ||
      this.getAttribute('aria-label') ||
      host.label ||
      host.text.gauge;
    const description = external(this.getAttribute('aria-describedby'));
    return { name, description };
  }

  private renderTitle() {
    const host = getGaugeHost(this);
    return host.label || host.sublabel
      ? html`<div>
          <div part="label">${host.label}</div>
          <div part="sublabel">${host.sublabel}</div>
        </div>`
      : nothing;
  }

  private computeCenterStyle(g: WarGaugeGeometry) {
    const host = getGaugeHost(this);
    const view = g.view;
    const center = g.linear
      ? undefined
      : {
          x: ((0 - view.x) / view.width) * 100,
          y: ((0 - view.y) / view.height) * 100,
          width: ((g.inner * 1.6) / view.width) * 100,
          height: ((g.inner * 1.2) / view.height) * 100,
        };
    // Half and quarter dials have no room below the centre.
    const lift = center && center.y > 75 ? -50 : 0;
    // Keep the readout clear of the needle and its cap.
    const needleDrop =
      center && host.option('showNeedle')
        ? ((g.inner * 0.45) / view.height) * 100
        : 0;
    const style = center
      ? `left:${center.x}%;top:${center.y + (lift ? -12 : 0) + needleDrop}%;--war-gauge-inner-width:${center.width}%;--war-gauge-inner-height:${center.height}%`
      : nothing;
    return style;
  }

  private renderPlot(g: WarGaugeGeometry, title: unknown, style: unknown) {
    const host = getGaugeHost(this);
    const view = g.view;
    const { min, max } = host.domain;
    return html`<div
      part="plot"
      @pointerdown=${host.onPointerDown}
      @pointermove=${host.onPointerMove}
      @pointerup=${host.onPointerUp}
      @pointercancel=${host.onPointerUp}
    >
      <svg
        viewBox="${view.x} ${view.y} ${view.width} ${view.height}"
        aria-hidden="true"
      >
        <slot name="defs"></slot>
        ${this.renderPatterns()}
        <g class="static">${this.renderStaticGroup(g)}</g>
        <g class="dynamic">${host.valueLayer(g)}</g>
      </svg>
      ${host.canvasDraw ? html`<canvas part="canvas" aria-hidden="true"></canvas>` : nothing}
      <div part="center" style=${style}>
        <slot name="center">
          ${host.labelPosition === 'inside' ? title : nothing} ${host.readout()}
          ${host.badges()}
        </slot>
      </div>
    </div>`;
  }

  private renderPatterns() {
    const host = getGaugeHost(this);
    const patterns = (host.ranges ?? []).some((r) => r.pattern);
    return patterns
      ? svg`<defs>
                      <pattern id="${host.uid}-stripes" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.5" height="4" fill="var(--war-color-surface)"></rect></pattern>
                      <pattern id="${host.uid}-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--war-color-surface)"></circle></pattern>
                      <pattern id="${host.uid}-crosshatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke="var(--war-color-surface)" stroke-width="0.8"></path></pattern>
                    </defs>`
      : nothing;
  }

  private renderStaticGroup(g: WarGaugeGeometry) {
    const host = getGaugeHost(this);
    const view = g.view;
    const { min, max } = host.domain;
    return host.canvasDraw
      ? host.staticLayer(g)
      : guard(
          [
            JSON.stringify([
              view,
              min,
              max,
              host.ranges,
              host.resolvedLocale,
              host.numberingSystem,
            ]),
            ...this.staticKeys(),
          ],
          () => host.staticLayer(g),
        );
  }

  private staticKeys(): unknown[] {
    const host = getGaugeHost(this);
    return [
      host.preset,
      host.showGridRings,
      host.gridRingCount,
      host.showTrack,
      host.trackColor,
      host.trackUrl,
      host.trackShadow,
      host.rangeMode,
      host.majorTickInterval,
      host.minorTicksPerInterval,
      host.tickPosition,
      host.majorTickLength,
      host.minorTickLength,
      host.showTickLabels,
      host.tickLabelOrientation,
      host.tickLabelOffset,
      host.hideOverlappingLabels,
      host.segments,
      host.rings,
      host.capStyle,
      host.cornerRadius,
      host.scale,
      host.scaleFn,
      host.decimals,
    ];
  }
}
