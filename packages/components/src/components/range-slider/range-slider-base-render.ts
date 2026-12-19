import { type TemplateResult, html, nothing } from 'lit';
import { colorScale } from '@warlockcode/warui-themes';
import { toRawValue } from './range-slider-model.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseKeyboard } from './range-slider-base-keyboard.js';

/** Bars, histogram, ticks, thumbs and control rendering of the range slider. */
export abstract class WarRangeSliderBaseRender extends WarRangeSliderBaseKeyboard {
  /** Visual start and length in percent, honouring `reverse`. */
  private span(from: number, to: number): string {
    const host = getRangeSliderHost(this);
    let a = host.at(from);
    let b = host.at(to);
    if (this.reverse) [a, b] = [100 - b, 100 - a];
    return `--s:${a}%;--w:${Math.max(0, b - a)}%`;
  }
  private spot(raw: number): string {
    const host = getRangeSliderHost(this);
    const p = host.at(raw);
    return `--s:${this.reverse ? 100 - p : p}%`;
  }
  private renderBars(): TemplateResult[] {
    const host = getRangeSliderHost(this);
    const { min, max } = host.shownBounds;
    const points = host.points;
    const bar = (from: number, to: number) =>
      html`<span class="fill" part="fill" style=${this.span(from, to)}></span>`;
    if (this.segments?.length || this.palette) {
      const edges = [min, ...points, max];
      const colors = this.palette
        ? colorScale(this.palette, edges.length - 1)
        : [];
      return edges.slice(1).map((to, i) => {
        const segment = this.segments?.[i];
        return html`<span
          class="segment"
          part="segment"
          data-tone=${segment?.tone ?? 'neutral'}
          title=${segment?.label ?? ''}
          style=${`${this.span(edges[i]!, to)}${colors[i] ? `;background:${colors[i]}` : ''}`}
        ></span>`;
      });
    }
    if (this.fill === 'none' || !points.length) return [];
    if (this.mode === 'at-least') return [bar(points[0]!, max)];
    if (this.mode === 'at-most' || this.mode === 'single')
      return [bar(min, points[0]!)];
    if (this.fill === 'outside')
      return [bar(min, points[0]!), bar(points.at(-1)!, max)];
    return [bar(points[0]!, points.at(-1)!)];
  }
  private renderHistogram() {
    return this.renderFeature('histogram');
  }
  private renderTicks() {
    return this.renderFeature('ticks');
  }
  private getThumbLimits(index: number): { low: number; high: number } {
    const host = getRangeSliderHost(this);
    const rules = host.rules;
    const crossing = rules.crossing !== 'stop' || rules.gapMode === 'push';
    const low =
      !crossing && index > 0
        ? host.points[index - 1]! + rules.minGap
        : rules.min;
    const high =
      !crossing && index < host.points.length - 1
        ? host.points[index + 1]! - rules.minGap
        : rules.max;
    return { low, high };
  }
  private handleThumbFocus(index: number): void {
    const host = getRangeSliderHost(this);
    host.active = index;
    host.dismissed = false;
    host.touch();
    host.send('focus-change', { index });
    this.requestUpdate();
  }
  private renderThumb(raw: number, index: number) {
    const host = getRangeSliderHost(this);
    const text = host.thumbText(index);
    const { low, high } = this.getThumbLimits(index);
    const tip = host.custom(this.tooltipFormat, raw) ?? text;
    return html`<span
      class="thumb"
      part="thumb"
      role="slider"
      tabindex=${this.disabled || host.disabledByForm ? -1 : 0}
      data-index=${index}
      data-testid=${this.testid ? `${this.testid}-thumb-${index}` : nothing}
      ?data-dragging=${host.dragging && host.active === index}
      ?data-dismissed=${host.dismissed}
      style=${this.spot(raw)}
      aria-label=${host.thumbName(index)}
      aria-valuemin=${low}
      aria-valuemax=${high}
      aria-valuenow=${raw}
      aria-valuetext=${host.thumbText(index, true)}
      aria-orientation=${this.orientation}
      aria-disabled=${String(this.disabled || host.disabledByForm)}
      aria-readonly=${String(this.readOnly)}
      aria-invalid=${String(host.showInvalid)}
      aria-describedby="description"
      aria-posinset=${index + 1}
      aria-setsize=${host.points.length}
      @keydown=${(e: KeyboardEvent) => host.onKeyDown(e, index)}
      @wheel=${(e: WheelEvent) => host.onWheel(e, index)}
      @focus=${() => this.handleThumbFocus(index)}
    >
      ${this.thumbTemplate ? this.thumbTemplate(index, text) : nothing}
      <span class="bubble" part="tooltip" aria-hidden="true"
        ><slot name=${index === host.active ? 'tooltip' : `tooltip-${index}`}
          >${
            this.callout && host.points.length > 1
              ? `${tip} (${host.pointsText([host.points[0]!, host.points.at(-1)!])})`
              : tip
          }</slot
        ></span
      >
    </span>`;
  }
  private icon(source: string) {
    if (!source) return nothing;
    return html`<span class="icon" part="icon" aria-hidden="true"
      >${
        /^(data:|https?:|\/)/.test(source)
          ? html`<img src=${source} alt="" />`
          : source
      }</span
    >`;
  }
  private renderZones(min: number, max: number): TemplateResult[] {
    return (this.blockedZones ?? []).map(
      (z) =>
        html`<span
          class="zone"
          part="zone"
          title=${z.label ?? ''}
          style=${this.span(
            toRawValue(z.from, this.type) ?? min,
            toRawValue(z.to, this.type) ?? max,
          )}
        ></span>`,
    );
  }
  private renderMarkers(min: number): TemplateResult[] {
    return (this.markers ?? []).map(
      (m) =>
        html`<span
          class="marker"
          part="marker"
          style=${this.spot(toRawValue(m.value, this.type) ?? min)}
          >${m.label ? html`<span>${m.label}</span>` : nothing}</span
        >`,
    );
  }
  private renderControl(): TemplateResult {
    const host = getRangeSliderHost(this);
    const { min, max } = host.shownBounds;
    const edges = this.reverse ? [max, min] : [min, max];
    return html`
      ${this.renderHistogram()}
      <div class="row">
        ${this.icon(this.startIcon)}
        <div class="track-box">
          <div
            class="track"
            part="track"
            style=${
              this.touchAction
                ? `--war-range-slider-touch-action:${this.touchAction}`
                : ''
            }
            @pointerdown=${host.onPointerDown}
            @pointermove=${host.onPointerMove}
            @pointerup=${host.onPointerEnd}
            @pointercancel=${host.onPointerEnd}
          >
            ${this.renderBars()}
            ${this.renderZones(min, max)}
            ${this.renderMarkers(min)}
            ${host.points.map((raw, i) => this.renderThumb(raw, i))}
          </div>
        </div>
        ${this.icon(this.endIcon)}
      </div>
      ${this.renderTicks()}
      ${
        this.endLabels
          ? html`<div class="ends" part="end-labels">
              <span>${this.formatValue(edges[0]!)}</span
              ><span>${this.formatValue(edges[1]!)}</span>
            </div>`
          : nothing
      }
    `;
  }
  private renderTools() {
    return this.renderFeature('tools');
  }
}
