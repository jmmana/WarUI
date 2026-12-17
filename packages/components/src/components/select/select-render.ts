import { nothing, html } from 'lit';
import { tokens } from './select-create.js';
import { SelectRenderSelected } from './select-render-selected.js';


/** Internal layer of `war-select`. */
export abstract class SelectRender extends SelectRenderSelected {

  override render() {
    const selected = this.selected;
    const value = this.getValue();
    const empty = this.empty;
    const message =
      this.error ||
      (this.reveal || this.validateOn === 'always' ? this.problem : '');
    const invalid =
      this.invalid ||
      Boolean(message) ||
      (this.hostInvalid !== null && this.hostInvalid !== 'false');
    const description = [this.textOf(this.describedBy), this.hint]
      .filter(Boolean)
      .join(' ');
    const name = this.accessibleName;
    const busy = this.pending || this.loading || this.vetoPending;
    const status = this.shown ? this.statusText : '';
    const descendant =
      this.shown && this.active >= 0 && this.view[this.active]
        ? `${this.uid}-option-${this.active}`
        : nothing;
    return html`
      ${
        this.label
          ? html`<span
              part="label"
              ?data-float=${this.shown || !empty}
              @click=${() => this.focusTrigger()}
              >${this.label}</span
            >`
          : nothing
      }
      <div
        class="control"
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
      >
        <div class="box">
          ${this.renderTags()}
          <button
            part="trigger"
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded=${this.shown ? 'true' : 'false'}
            aria-controls="${this.uid}-listbox"
            aria-activedescendant=${this.searching ? nothing : descendant}
            ?data-open=${this.shown}
            aria-label=${name || nothing}
            aria-describedby=${description ? `${this.uid}-hint` : nothing}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-errormessage=${message ? `${this.uid}-error` : nothing}
            aria-required=${this.required ? 'true' : nothing}
            aria-readonly=${this.readonly ? 'true' : nothing}
            aria-busy=${busy ? 'true' : nothing}
            ?disabled=${this.disabled || this.formDisabled}
            ?data-empty=${empty}
            ?data-unresolved=${!empty && !selected}
            @click=${() => (this.shown ? this.hide('trigger') : this.show())}
            @keydown=${this.onKeydown}
          >
            <slot name="prefix"></slot>
            ${
              empty
                ? this.renderEmptyValue()
                : this.multiple
                  ? html`<span
                      part="value"
                      class=${this.summarised ? '' : 'announce'}
                      >${this.text('summary', this.list.length)}</span
                    >`
                  : this.renderSingle(selected, value)
            }
            ${this.renderPendingMark()}
            <span aria-hidden="true">${busy ? '…' : '▾'}</span>
          </button>
          ${
            this.clearable && !empty && !this.locked
              ? html`<button
                  part="clear"
                  type="button"
                  aria-label=${this.text('clear')}
                  @click=${() => this.userClear('pointer')}
                >
                  ×
                </button>`
              : nothing
          }
          <slot name="suffix"></slot>
        </div>
        <div
          part="panel"
          @keydown=${this.onPanelKeydown}
          data-align=${this.placement.endsWith('end') ? 'end' : 'start'}
          data-width=${this.panelWidth}
          data-mode=${this.presentation}
          style="--war-select-offset: ${this.panelOffset}px"
          ?hidden=${!this.shown}
        >
          ${this.renderHeaderArea()}
          ${
            this.searching
              ? html`<input
                  part="search"
                  type="text"
                  role="combobox"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  inputmode="search"
                  enterkeyhint=${this.creatable ? 'enter' : 'done'}
                  dir="auto"
                  aria-autocomplete="list"
                  aria-expanded="true"
                  aria-controls="${this.uid}-listbox"
                  aria-activedescendant=${descendant}
                  aria-label=${this.text('search')}
                  .value=${this.typedQuery}
                  @keydown=${this.onKeydown}
                  @compositionstart=${() => (this.composing = true)}
                  @compositionend=${(event: Event) => {
                    this.composing = false;
                    this.onType((event.target as HTMLInputElement).value);
                  }}
                  @paste=${(event: ClipboardEvent) => {
                    const text = event.clipboardData?.getData('text') ?? '';
                    if (
                      !this.creatable ||
                      tokens(text, this.tokenSeparators).length < 2
                    )
                      return;
                    event.preventDefault();
                    this.onType(this.typedQuery + text, true);
                  }}
                  @input=${(event: Event) => {
                    if (!this.composing || this.filterDuringComposition)
                      this.onType((event.target as HTMLInputElement).value);
                  }}
                />`
              : nothing
          }
          ${this.renderTools()} ${this.renderSelectAll()}
          ${
            this.notice
              ? html`<div part="notice">${this.notice}</div>`
              : nothing
          }
          ${
            status
              ? html`<div part="message">
                  ${this.renderMessage(status, busy)}
                  ${
                    this.loadFailed && !busy && this.showRetry
                      ? html`<button
                          part="retry"
                          type="button"
                          @click=${() => this.retryLoad()}
                        >
                          ${this.text('retry')}
                        </button>`
                      : nothing
                  }
                </div>`
              : nothing
          }
          <div
            part="listbox"
            role="listbox"
            tabindex="-1"
            id="${this.uid}-listbox"
            aria-label=${name || nothing}
            aria-description=${this.listDescription || nothing}
            aria-busy=${busy ? 'true' : nothing}
            aria-multiselectable=${this.multiple ? 'true' : nothing}
            ?hidden=${!this.shown}
            @scroll=${(event: Event) => {
              this.onListScroll(event.target as HTMLElement);
              if (this.virtualised)
                this.scrolled = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${this.renderList()} ${this.renderListEnd()}
          </div>
          ${this.renderUnavailable()} ${this.renderInspector()}
          ${this.renderFooterArea()} ${this.renderCommitBar()}
        </div>
      </div>
      <div part="hint" id="${this.uid}-hint" ?hidden=${!this.hint}>
        ${description}
      </div>
      <div part="error" id="${this.uid}-error" ?hidden=${!message}>
        ${message}
      </div>
      <div class="announce" role="status">${this.announcement}</div>
    `;
  }
}

