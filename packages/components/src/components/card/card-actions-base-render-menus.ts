import type { CardAction, CardActionItem } from './card-actions-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getKindOf } from './card-actions-shortcuts.js';
import { CardActionsRenderActionBase } from './card-actions-base-render-action.js';

/** Renders the split button, overflow menu, confirmation and popup. */
export class CardActionsRenderMenusBase extends CardActionsRenderActionBase {
  protected renderSplit(
    action: CardAction,
    main: TemplateResult,
    state: 'disabled' | 'busy' | '',
  ): TemplateResult {
    const open = this.popup?.owner === action.id;
    const toggle = (button: HTMLElement): void => {
      if (open) this.closePopup(false);
      else this.openPopup(action.id, button);
    };
    return html`<span class="split" part="action-split">
      ${main}<button
        type="button"
        part="action action-split-toggle ${action === this.host.primaryAction ? 'action-primary' : 'action-secondary'}"
        data-action=${`${action.id}:menu`}
        ?data-destructive=${action.destructive}
        ?disabled=${state === 'disabled'}
        aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
        aria-haspopup="menu"
        aria-expanded=${open ? 'true' : 'false'}
        aria-controls=${ifDefined(open ? `${this.deps.uid()}-menu` : undefined)}
        aria-label=${this.deps.message('cardMoreOptions', { label: action.label })}
        @click=${(event: MouseEvent) => {
          if (!state) toggle(event.currentTarget as HTMLElement);
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'ArrowDown' && !state && !open) {
            event.preventDefault();
            toggle(event.currentTarget as HTMLElement);
          }
        }}
      >
        <span aria-hidden="true">▾</span>
      </button>
    </span>`;
  }

  protected renderMore(count: number): TemplateResult {
    const open = this.popup?.owner === '';
    const off = this.host.disabled || this.host.actionsDisabled;
    return html`<button
      type="button"
      part="action action-secondary action-more action-icon-only"
      ?disabled=${off}
      aria-disabled=${ifDefined(!off && (this.host.busy || this.deps.blocked()) ? 'true' : undefined)}
      aria-haspopup="menu"
      aria-expanded=${open ? 'true' : 'false'}
      aria-controls=${ifDefined(open ? `${this.deps.uid()}-menu` : undefined)}
      aria-label=${this.deps.message('cardMoreActions', { count })}
      @click=${(event: MouseEvent) => {
        if (this.host.busy || this.deps.blocked()) return;
        if (open) this.closePopup(false);
        else this.openPopup('', event.currentTarget as HTMLElement);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'ArrowDown' && !open && !this.host.busy) {
          event.preventDefault();
          this.openPopup('', event.currentTarget as HTMLElement);
        }
      }}
    >
      <span aria-hidden="true">⋯</span>
    </button>`;
  }

  protected renderConfirm(): TemplateResult | typeof nothing {
    const current = this.confirming;
    if (!current) return nothing;
    const message =
      current.action.confirmMessage ??
      this.deps.message('cardConfirmMessage', { label: current.action.label });
    const id = `${this.deps.uid()}-confirm`;
    return html`<div
      part="confirm"
      class="confirm"
      role="alertdialog"
      aria-labelledby=${id}
      data-war-control
      @keydown=${(event: KeyboardEvent) => this.onConfirmKey(event)}
    >
      <span id=${id}>${message}</span>
      <button
        type="button"
        part="action action-secondary confirm-cancel"
        @click=${() => this.closeConfirm('cancel')}
      >
        ${this.deps.message('cardCancel')}
      </button>
      <button
        type="button"
        part="action action-primary confirm-accept"
        data-destructive
        @click=${() => this.closeConfirm('accept')}
      >
        ${current.action.label}
      </button>
    </div>`;
  }

  /** The floating menu of the overflow control or of a split button. */
  renderPopup(): TemplateResult | typeof nothing {
    const popup = this.popup;
    if (!popup) return nothing;
    const entries = this.menuModel();
    const owner = this.list().find((action) => action.id === popup.owner);
    return html`<div
      part="action-menu"
      id=${`${this.deps.uid()}-menu`}
      role="menu"
      data-war-control
      aria-label=${
        owner
          ? owner.label
          : this.deps.message('cardMoreActions', { count: entries.length })
      }
      style=${`inset-inline-start:${popup.left}px;inset-block-end:${popup.bottom}px`}
      @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
      @click=${(event: MouseEvent) => this.onMenuClick(event)}
    >
      ${entries.map(({ action, parent }, index) => {
        const type = getKindOf(action);
        const toggle = type === 'toggle' || type === 'switch';
        const state = this.state((parent ?? action).id);
        return html`<button
          type="button"
          part="action-menu-item"
          role=${toggle ? 'menuitemcheckbox' : 'menuitem'}
          data-index=${index}
          ?disabled=${state === 'disabled' || (!!parent && !!(action as CardActionItem).disabled)}
          aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
          aria-checked=${ifDefined(toggle ? String(this.pressedOf(action)) : undefined)}
        >
          ${action.label}
        </button>`;
      })}
    </div>`;
  }
}
