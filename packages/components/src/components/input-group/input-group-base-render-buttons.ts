import type * as Actions from './features/actions.js';
import type * as Suggest from './features/suggest.js';
import { html, nothing } from 'lit';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseRenderParts } from './input-group-base-render-parts.js';

/** Template rendering of buttons and popups of the input group. */
export abstract class WarInputGroupBaseRenderButtons extends WarInputGroupBaseRenderParts {
  private renderButtons(): unknown {
    return html`
      ${this.renderEditButtons()} ${this.renderToggleButtons()}
      ${this.renderActionButtons()} ${this.renderMenuButtons()}
    `;
  }
  private renderEditButtons(): unknown {
    const host = getInputGroupHost(this);
    const secret = this.parts.some((p) => p.type === 'password');
    return html`
      ${
        this.clearable && this.value && !this.readOnly
          ? host.button('clear', host.text('inputGroupClear'), '✕')
          : nothing
      }
      ${
        this.revealable && secret
          ? host.button(
              'reveal',
              host.text(host.revealed ? 'inputGroupHide' : 'inputGroupShow'),
              '👁',
              {
                pressed: host.revealed,
                onClick: () => (host.revealed = !host.revealed),
              },
            )
          : nothing
      }
      ${
        this.steppers
          ? html`${host.button('decrease', host.text('inputGroupDecrease'), '−')}
            ${host.button('increase', host.text('inputGroupIncrease'), '+')}`
          : nothing
      }
    `;
  }
  private renderToggleButtons(): unknown {
    const host = getInputGroupHost(this);
    return (this.toggles ?? []).map(
      (toggle) =>
        html`<button
          type="button"
          part="button"
          data-action=${toggle.id}
          role=${toggle.switch ? 'switch' : nothing}
          aria-checked=${toggle.switch ? String(!!toggle.pressed) : nothing}
          aria-pressed=${toggle.switch ? nothing : String(!!toggle.pressed)}
          ?disabled=${this.disabled}
          @click=${() => host.toggle(toggle)}
        >
          ${toggle.label}
        </button>`,
    );
  }
  private renderActionButtons(): unknown {
    const host = getInputGroupHost(this);
    return html`
      ${
        this.copyable
          ? host.button(
              'copy',
              host.text(
                host.outcome === 'copied'
                  ? 'inputGroupCopied'
                  : 'inputGroupCopy',
              ),
              host.outcome === 'copied' ? '✓' : '⧉',
            )
          : nothing
      }
      ${
        this.generator
          ? host.button('generate', host.text('inputGroupGenerate'), '⟳')
          : nothing
      }
      ${
        this.voiceInput
          ? host.button('voice', host.text('inputGroupVoice'), '🎤')
          : nothing
      }
      ${
        this.scanner
          ? host.button('scan', host.text('inputGroupScan'), '▦')
          : nothing
      }
      ${
        this.actionLabel
          ? host.button(
              'submit',
              this.loading ? host.text('inputGroupLoading') : this.actionLabel,
              this.loading ? '…' : this.actionLabel,
              { primary: true, disabled: this.loading },
            )
          : nothing
      }
    `;
  }
  private renderMenuButtons(): unknown {
    const host = getInputGroupHost(this);
    const items = this.menuItems;
    const main =
      this.splitButton && items?.length
        ? (items.find((i) => i.id === host.lastMenu && this.rememberLast) ??
          items[0])
        : undefined;
    return html`
      ${
        main
          ? host.button(main.id, main.label, main.label, {
              primary: true,
              onClick: () => host.chooseMenu(main.id),
            })
          : nothing
      }
      ${
        items?.length
          ? host.button('menu', host.text('inputGroupMore'), '▾', {
              expanded: host.open === 'menu',
              onClick: () => (host.open = host.open === 'menu' ? '' : 'menu'),
            })
          : nothing
      }
    `;
  }
  private renderPopup(): unknown {
    const host = getInputGroupHost(this);
    const actions = this.feature<typeof Actions>('actions');
    if (host.open === 'menu') return actions?.renderMenu(host);
    if (host.open === 'suggest')
      return this.feature<typeof Suggest>('suggest')?.renderList(host);
    if (host.open === 'confirm') return actions?.renderConfirm(host);
    return nothing;
  }
  private renderExtra(): unknown {
    return this.renderFeature('extra');
  }
}
