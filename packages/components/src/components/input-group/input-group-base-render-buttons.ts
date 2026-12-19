import { html, nothing, type TemplateResult } from 'lit';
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
    if (host.open === 'menu') return this.renderMenuPopup();
    if (host.open === 'suggest') return this.renderSuggestPopup();
    if (host.open === 'confirm') return this.renderConfirmPopup();
    return nothing;
  }
  private renderMenuPopup(): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<ul part="menu" role="menu">
      ${this.menuItems?.map(
        (item) =>
          html`<li role="none">
            <button
              type="button"
              role="menuitem"
              data-menu=${item.id}
              @click=${() => host.chooseMenu(item.id)}
            >
              ${item.label}
            </button>
          </li>`,
      )}
    </ul>`;
  }
  private renderSuggestPopup(): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<ul part="suggestions" role="listbox">
      ${host.options_.map(
        (item, i) =>
          html`<li
            role="option"
            aria-selected=${i === host.active}
            aria-posinset=${i + 1}
            aria-setsize=${host.options_.length}
            @pointerdown=${(event: Event) => {
              event.preventDefault();
              host.pick(item);
            }}
          >
            ${item.label}
          </li>`,
      )}
      ${
        host.matches_ > host.options_.length
          ? html`<li role="presentation" data-more>
              +${new Intl.NumberFormat(host.language).format(host.matches_ - host.options_.length)}
            </li>`
          : nothing
      }
    </ul>`;
  }
  private renderConfirmPopup(): TemplateResult {
    const host = getInputGroupHost(this);
    return html`<div
      part="menu"
      role="alertdialog"
      aria-label=${this.confirmMessage || host.text('inputGroupConfirm')}
    >
      <p>${this.confirmMessage || host.text('inputGroupConfirm')}</p>
      <button
        type="button"
        data-confirm="yes"
        @click=${() => void this.run(host.pending, true)}
      >
        ${host.text('inputGroupYes')}
      </button>
      <button type="button" data-confirm="no" @click=${() => (host.open = '')}>
        ${host.text('inputGroupNo')}
      </button>
    </div>`;
  }
  private renderExtra(): unknown {
    return this.renderFeature('extra');
  }
}
