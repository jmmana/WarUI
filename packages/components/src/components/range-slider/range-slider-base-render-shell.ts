import { html, nothing, type TemplateResult } from 'lit';
import { resolveSliderTheme } from '../slider/slider-theme.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseRender } from './range-slider-base-render.js';

/** Base wrapper, heading, filter popover, messages and description rendering of the range slider. */
export abstract class WarRangeSliderBaseRenderShell extends WarRangeSliderBaseRender {
  private renderBase(label: string, brand: Record<string, string>): TemplateResult {
    const host = getRangeSliderHost(this);
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches ?? false;
    const tier =
      this.resizeMode === 'auto' && host.width > 0 && host.width < this.minSize
        ? 'compact'
        : 'full';
    return html`<div
      class="base"
      part="base"
      role="group"
      aria-label=${this.getAttribute('aria-label') ?? label}
      aria-describedby="description"
      aria-busy=${String(this.busy || this.loading)}
      data-testid=${this.testid ?? nothing}
      data-theme=${resolveSliderTheme(this, this.theme, prefersDark)}
      data-orientation=${this.orientation}
      data-size=${this.size}
      data-density=${this.density}
      data-variant=${this.variant}
      data-shape=${this.thumbShape}
      data-label=${this.labelPosition}
      data-tooltip=${this.tooltip}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-touch=${this.touchTargets}
      data-tier=${tier}
      data-state=${host.dragging ? 'dragging' : this.dirty ? 'dirty' : 'pristine'}
      ?data-focus-only=${this.showOnFocus}
      ?data-disabled=${this.disabled || host.disabledByForm}
      ?data-readonly=${this.readOnly}
      ?data-invalid=${host.showInvalid}
      ?data-print=${this.print}
      style=${this.getBaseStyle(brand)}
    >
      ${this.renderNonce()}
      ${this.renderHeading(label)}
      ${this.renderFilter(label)}
      ${this.renderMessages()}
      ${this.renderDescription(label)}
    </div>`;
  }
  private getBaseStyle(brand: Record<string, string>): string {
    return [
      ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
      this.fontScale ? `--war-range-slider-font-scale:${this.fontScale}` : '',
      this.lineHeight
        ? `--war-range-slider-line-height:${this.lineHeight}`
        : '',
      this.writingMode !== 'horizontal-tb'
        ? `--war-range-slider-writing-mode:${this.writingMode}`
        : '',
    ]
      .filter(Boolean)
      .join(';');
  }
  private renderNonce(): unknown {
    return this.nonce
      ? html`<style nonce=${this.nonce}>
          :host {
            --war-range-slider-nonce: 1;
          }
        </style>`
      : nothing;
  }
  private renderHeading(label: string): TemplateResult {
    return html`<div class="head">
      <span class="label" part="label" id="label"
        >${this.bidi === 'off' ? label : html`<bdi>${label}</bdi>`}</span
      >
      <output part="output" dir=${this.bidi === 'isolate' ? 'auto' : nothing}
        ><bdi>${this.describe()}</bdi></output
      >
    </div>`;
  }
  private renderBody(): TemplateResult {
    const host = getRangeSliderHost(this);
    const { min, max } = host.bounds;
    const empty = max <= min || (this.data !== null && !this.data.length);
    if (host.thrown)
      return html`<div class="error" role="alert">
        ${host.text('rangeSliderError')}: ${host.thrown}
        <button type="button" @click=${() => this.retry()}>
          ${host.text('rangeSliderRetry')}
        </button>
      </div>`;
    if (this.loading)
      return html`<div role="status">${host.text('rangeSliderLoading')}</div>`;
    if (empty)
      return html`<div part="empty">
        <slot name="empty"
          >${this.emptyContent || host.text('rangeSliderEmpty')}</slot
        >
      </div>`;
    return html`${host.renderControl()}${host.renderTools()}`;
  }
  private renderFilter(label: string): TemplateResult {
    const host = getRangeSliderHost(this);
    const content = html`
      <div class="interactive">${this.renderBody()}</div>
      <div class="static">${label}: ${this.describe()}</div>
    `;
    if (!this.filterPopover) return html`<div>${content}</div>`;
    return html`<button
        type="button"
        part="trigger"
        aria-expanded=${String(this.popoverOpen)}
        @click=${() => {
          this.popoverOpen = !this.popoverOpen;
        }}
      >
        ${host.text('rangeSliderFilter')}
      </button>
      ${
        this.popoverOpen
          ? html`<div class="panel" part="panel" role="group">${content}</div>`
          : nothing
      }`;
  }
  private renderMessages(): TemplateResult {
    const host = getRangeSliderHost(this);
    const errors = host.showInvalid ? this.errors : [];
    const changes = this.changeSummary ? this.describeChanges() : '';
    return html`${
        errors.length || host.entry
          ? html`<div class="error" role="alert">
              ${[...errors, host.entry].filter(Boolean).join(' ')}
            </div>`
          : nothing
      }
      ${
        this.warnings.length
          ? html`<div class="warning" role="status">
              ${this.warnings.join(' ')}
            </div>`
          : nothing
      }
      ${changes ? html`<div part="changes">${changes}</div>` : nothing}
      ${
        this.showKeymap
          ? html`<small part="keymap">${host.text('rangeSliderKeys')}</small>`
          : nothing
      }`;
  }
  private renderDescription(label: string): TemplateResult {
    const host = getRangeSliderHost(this);
    return html`<div
      id="description"
      class=${this.textAlternative === 'visible' ? '' : 'sr'}
      ?hidden=${this.textAlternative === 'hidden'}
    >
      ${label}:
      ${this.describe()}${
        this.readOnly ? `. ${host.text('rangeSliderReadOnly')}` : ''
      }.
      ${this.getAttribute('aria-description') ?? ''}
    </div>`;
  }
}
