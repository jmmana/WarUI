import { type TemplateResult, html, nothing } from 'lit';
import { countries, patterns } from './input-group-model.js';
import type { WarInputGroupState } from './input-group-types.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseRenderButtons } from './input-group-base-render-buttons.js';

/** Template rendering of the field, message and footer of the input group. */
export abstract class WarInputGroupBaseRenderView extends WarInputGroupBaseRenderButtons {
  private renderView(): TemplateResult {
    const host = getInputGroupHost(this);
    const state = this.state;
    const prefix = this.resolvePrefix();
    const suffix = this.resolveSuffix();
    return html`
      ${this.renderField(state, prefix, suffix)}
      <div part="popup">${host.renderPopup()}</div>
      ${this.renderMessage(state)}
      <span part="sr" id="addons"
        >${[prefix, suffix].filter(Boolean).join(' ')}</span
      >
      <div part="extra">${host.renderExtra()}</div>
      ${
        this.tooltip
          ? html`<div part="tooltip" role="tooltip">
              <slot name="tooltip">${this.tooltip}</slot>
            </div>`
          : nothing
      }
      ${this.showStatesAsText ? html`<p part="text">${this.describe()}</p>` : nothing}
      <span part="sr" role="status" aria-live=${this.announceLevel}
        >${host.announcement}</span
      >
    `;
  }
  private resolvePrefix(): string {
    return (
      this.prefixText ||
      this.schema?.prefix ||
      (this.pattern === 'phone'
        ? (countries[this.values.country ?? '']?.flag ?? '')
        : (patterns.get(this.pattern)?.prefix ?? ''))
    );
  }
  private resolveSuffix(): string {
    return (
      this.suffixText ||
      this.schema?.suffix ||
      patterns.get(this.pattern)?.suffix ||
      ''
    );
  }
  private resolveMessage(state: WarInputGroupState): string {
    const host = getInputGroupHost(this);
    const shownError =
      this.errorState ||
      (state.status === 'error'
        ? this.errorText ||
          Object.values(state.errors).join('. ') ||
          this.message
        : '');
    return (
      shownError ||
      (host.outcome === 'failed' ? host.text('inputGroupFailed') : '') ||
      (host.outcome === 'done' ? host.text('inputGroupDone') : '') ||
      this.message ||
      this.helperText
    );
  }
  private renderField(
    state: WarInputGroupState,
    prefix: string,
    suffix: string,
  ): TemplateResult {
    const host = getInputGroupHost(this);
    const label = this.label || this.schema?.label || '';
    return html`<div part="field">
      ${label ? html`<span part="label" id="label">${label}</span>` : nothing}
      <div
        part="group"
        role="group"
        aria-label=${label || this.getAttribute('aria-label') || host.text('inputGroupLabel')}
        aria-disabled=${this.disabled ? 'true' : nothing}
        aria-busy=${this.loading ? 'true' : nothing}
        title=${this.disabled && this.disabledReason ? this.disabledReason : nothing}
        data-testid=${this.testId || nothing}
        @keydown=${(event: KeyboardEvent) => host.handleKeydown(event)}
        @focusout=${(event: FocusEvent) => {
          if (!this.shadowRoot!.contains(event.relatedTarget as Node | null)) {
            if (host.open === 'suggest') host.open = '';
          }
        }}
      >
        <slot name="start"></slot>
        ${host.renderIcon('start', this.prefixIcon)}
        ${prefix ? html`<span part="addon prefix">${prefix}</span>` : nothing}
        ${host.renderAddons('start')}
        ${this.parts.map((part, i) => host.renderPart(part, i, state.errors))}
        <slot></slot>
        ${this.renderCounter()} ${this.renderStatusAddon(state)}
        ${suffix ? html`<span part="addon suffix">${suffix}</span>` : nothing}
        ${host.renderAddons('end')} ${host.renderIcon('end', this.suffixIcon)}
        ${host.renderButtons()}
        <slot name="end"></slot>
      </div>
    </div>`;
  }
  private renderCounter(): unknown {
    const host = getInputGroupHost(this);
    if (!this.counter) return nothing;
    return html`<span
      part="addon counter"
      aria-label=${host.text('inputGroupCount', {
        count: this.value.length,
        max: this.counter,
      })}
      >${this.value.length}/${this.counter}</span
    >`;
  }
  private renderStatusAddon(state: WarInputGroupState): unknown {
    if (!this.statusIcon || state.status === 'none') return nothing;
    const icons = { error: '⛔', warning: '⚠', success: '✓', info: 'ℹ' };
    return html`<span part="addon status" aria-label=${state.status}
      >${icons[state.status]}</span
    >`;
  }
  private renderMessage(state: WarInputGroupState): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<div part="message" id="message">
      ${this.resolveMessage(state)}
      ${this.disabled && this.disabledReason ? this.disabledReason : nothing}
      ${
        this.errorState || host.outcome === 'failed'
          ? html`<button
              type="button"
              data-action="retry"
              @click=${() => void this.retry().catch(() => undefined)}
            >
              ${host.text('inputGroupRetry')}
            </button>`
          : nothing
      }
    </div>`;
  }
}
