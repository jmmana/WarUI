import { type TemplateResult, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { CardAction, Shortcut } from './card-actions-types.js';
import { getKindOf } from './card-actions-shortcuts.js';
import { safeHref } from './card-interaction.js';
import { CardActionsLifecycleBase } from './card-actions-base-lifecycle.js';

/** Renders the action region and each action button. */
export abstract class CardActionsRenderActionBase extends CardActionsLifecycleBase {
  protected abstract renderMore(count: number): TemplateResult;
  protected abstract renderConfirm(): TemplateResult | typeof nothing;
  protected abstract renderSplit(
    action: CardAction,
    main: TemplateResult,
    state: 'disabled' | 'busy' | '',
  ): TemplateResult;

  // ---- rendering ----

  /** Group, confirmation prompt and result of the actions region. */
  renderRegion(): TemplateResult {
    const { shown, hidden } = this.partition();
    const full =
      this.host.fullWidthAction && shown.length === 1 && hidden.length === 0;
    const result = this.result();
    return html`<div
        part="action-group"
        class="action-group"
        role="group"
        aria-label=${this.deps.message('cardActionsGroup', { title: this.deps.name() })}
        aria-busy=${ifDefined(this.host.busy ? 'true' : undefined)}
        ?data-busy=${this.host.busy}
        ?data-full=${full}
        data-war-control
      >
        ${this.ordered(shown).map((action) => this.renderAction(action))}${
          hidden.length ? this.renderMore(hidden.length) : nothing
        }
      </div>
      ${this.renderConfirm()}
      ${
        result
          ? html`<div
              part="result"
              class="result"
              data-status=${result.status}
              data-war-control
            >
              <span aria-hidden="true"
                >${result.status === 'success' ? '✓' : '✗'}</span
              >
              ${result.message}
            </div>`
          : nothing
      }`;
  }

  protected renderAction(action: CardAction): TemplateResult {
    const { type, state, parts, loading, iconOnly, label, common, shortcut, inner, tooltip, tipId } = this.computeTypeForRenderAction(action);
    let control: TemplateResult;
    if (type === 'link') {
      control = this.computeUrl(action, state, parts, loading, iconOnly, label, common, shortcut, inner);
    } else {
      control = html`<button
        type="button"
        part=${parts}
        data-action=${action.id}
        ?data-destructive=${action.destructive}
        ?data-loading=${loading}
        ?disabled=${state === 'disabled'}
        role=${ifDefined(type === 'switch' ? 'switch' : undefined)}
        aria-pressed=${ifDefined(type === 'toggle' ? String(this.pressedOf(action)) : undefined)}
        aria-checked=${ifDefined(type === 'switch' ? String(this.pressedOf(action)) : undefined)}
        aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
        aria-busy=${ifDefined(loading ? 'true' : undefined)}
        aria-label=${ifDefined(iconOnly ? label : undefined)}
        aria-describedby=${ifDefined(common.describedBy)}
        aria-keyshortcuts=${ifDefined(shortcut?.aria)}
        @click=${() => this.activate(action, undefined, 'pointer')}
      >
        ${inner}
      </button>`;
    }
    if (type === 'button' && this.items(action).length)
      control = this.renderSplit(action, control, state);
    return applyRenderAction(tooltip, control, tipId);
  }

  /** Computes url for renderAction. */
  private computeUrl(action: CardAction, state: string, parts: string, loading: boolean, iconOnly: boolean, label: string, common: { describedBy: string | undefined; }, shortcut: Shortcut | undefined, inner: TemplateResult) {
    const url = safeHref(action.href ?? '');
    const live = !!url && state === '';
    const blank = action.target === '_blank';
    const control = html`<a
        part=${parts}
        data-action=${action.id}
        ?data-destructive=${action.destructive}
        ?data-loading=${loading}
        href=${ifDefined(live ? url : undefined)}
        target=${ifDefined(live && blank ? '_blank' : undefined)}
        rel=${ifDefined(live && blank ? 'noopener noreferrer' : undefined)}
        role=${ifDefined(live ? undefined : 'link')}
        tabindex=${ifDefined(!live && state !== 'disabled' && url ? '0' : undefined)}
        aria-disabled=${ifDefined(live ? undefined : 'true')}
        aria-busy=${ifDefined(loading ? 'true' : undefined)}
        aria-label=${ifDefined(iconOnly ? label : undefined)}
        aria-describedby=${ifDefined(common.describedBy)}
        aria-keyshortcuts=${ifDefined(shortcut?.aria)}
        @click=${(event: MouseEvent) => this.onLink(event, action)}
        >${inner}${this.applyRenderActionForRenderAction(blank)}</a
      >`;
    return control;
  }

  /** Applies render action for render action for renderAction. */
  private applyRenderActionForRenderAction(blank: boolean) {
    return blank
      ? html`<span class="sr-only">
                ${this.deps.message('cardOpensNewTab')}</span
              >`
      : nothing;
  }

  /** Computes type for render action for renderAction. */
  private computeTypeForRenderAction(action: CardAction) {
    const type = getKindOf(action);
    const primary = action === this.host.primaryAction;
    const state = this.state(action.id);
    const loading = this.loading(action.id);
    const iconOnly = !!action.iconOnly && !!action.icon;
    const label = action.label || action.tooltip || action.id;
    const shortcut = this.shortcutOf(action);
    const tipId = `${this.deps.uid()}-tip-${action.id}`;
    const tooltip = action.tooltip?.trim() ?? '';
    const parts = [
      'action',
      primary ? 'action-primary' : 'action-secondary',
      `action-${type}`,
      iconOnly ? 'action-icon-only' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const common = {
      describedBy: tooltip && tooltip !== label ? tipId : undefined,
    };
    const inner = html`${loading
        ? html`<span
            part="action-spinner"
            class="spinner"
            aria-hidden="true"
          ></span>`
        : action.icon
          ? html`<span part="action-icon" aria-hidden="true"
              >${action.icon}</span
            >`
          : nothing}${type === 'switch'
        ? html`<span class="track" aria-hidden="true"></span>`
        : nothing}${iconOnly ? nothing : html`<span part="action-label">${label}</span>`}${shortcut && this.host.shortcutHints
        ? html`<kbd part="action-shortcut" aria-hidden="true"
            >${shortcut.label}</kbd
          >`
        : nothing}`;
    return { type, state, parts, loading, iconOnly, label, common, shortcut, inner, tooltip, tipId };
  }
}

/** Applies render action for renderAction. */
function applyRenderAction(tooltip: string, control: TemplateResult, tipId: string): TemplateResult {
  return tooltip
    ? html`<span class="tip" part="action-wrap"
          >${control}<span part="tooltip" id=${tipId} role="tooltip"
            >${tooltip}</span
          ></span
        >`
    : control;
}
