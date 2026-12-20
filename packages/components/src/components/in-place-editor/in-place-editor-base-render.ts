import { type TemplateResult, html, nothing } from 'lit';
import { inPlaceEditorNormalizeUrl, inPlaceEditorText, inPlaceEditorMarkdown } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseDisplay } from './in-place-editor-base-display.js';

/** Template of the display, status and editing parts of the in-place editor.
 *
 * @csspart display - The display button.
 * @csspart editor - The editor field.
 * @csspart error - The error text.
 * @csspart buttons - The save and cancel buttons.
 */
export abstract class InPlaceEditorBaseRender extends InPlaceEditorBaseDisplay {
  // Render ------------------------------------------------------------------------

  protected override render(): TemplateResult {
    const host = getInPlaceEditorHost(this);
    const status = this.error || this.loading ? this.renderStatus(false) : null;
    return this.kit(
      html`<div class="root" part="root">
          ${
            status ??
            html`${host.editing ? this.renderEditing() : this.renderDisplay()}
            ${this.renderStatus2()}`
          }
        </div>
        ${this.renderExtras()}`,
    );
  }


  private renderStatus2(): TemplateResult | typeof nothing {
    const host = getInPlaceEditorHost(this);
    const blocked = !host.editing && this.blockedReason;
    return html`${
      host.confirming
        ? html`<div
            role="alertdialog"
            part="confirm"
            aria-label=${this.msg('confirm')}
          >
            ${host.confirmMessage || this.msg('confirm')}
            <button type="button" @click=${() => void this.confirmSave()}>
              ${this.msg('save')}
            </button>
            <button
              type="button"
              @click=${() => {
                host.confirming = false;
                this.requestUpdate();
              }}
            >
              ${this.msg('cancel')}
            </button>
          </div>`
        : nothing
    }
    ${
      host.errors.length
        ? html`<div class="error" part="error" role="alert" id="err">
            ${host.errors.join(' ')}
          </div>`
        : nothing
    }
    ${
      host.warnings.length
        ? html`<div class="warning" part="warning">
            ${host.warnings.join(' ')}
          </div>`
        : nothing
    }
    ${host.validating ? html`<div class="status">${this.msg('validating')}</div>` : nothing}
    ${host.saving ? html`<div class="status" role="status">${this.msg('saving')}</div>` : nothing}
    ${host.feedback ? html`<div class="status saved" role="status">${host.feedback}</div>` : nothing}
    ${host.hasConflict ? html`<div class="error" role="alert">${this.msg('conflict')}</div>` : nothing}
    ${host.pendingSaves.length ? html`<div class="status">${this.msg('offline')} (${host.pendingSaves.length})</div>` : nothing}
    ${blocked && host.showOnFocus ? html`<div class="hint-text">${blocked}</div>` : nothing}
    ${host.presence.length ? html`<div class="hint-text" part="presence">${host.presence.join(', ')}</div>` : nothing}`;
  }


  private async confirmSave(): Promise<void> {
    const host = getInPlaceEditorHost(this);
    host.confirming = true;
    const next = host.fromDraft(host.draft);
    host.confirming = false;
    await host.commit(next);
  }


  private renderDisplay(): TemplateResult {
    const host = getInPlaceEditorHost(this);
    const shown = this.displayValue;
    const empty = shown === '';
    const blocked = this.blockedReason;
    return html`<button
        type="button"
        class="display"
        part="display"
        aria-label=${`${this.label ? `${this.label}: ` : ''}${empty ? host.emptyLabel : shown}`}
        aria-describedby=${host.hint || blocked ? 'hint' : nothing}
        aria-disabled=${blocked ? 'true' : nothing}
        aria-posinset=${host.ariaPosinset || nothing}
        aria-setsize=${host.ariaSetsize || nothing}
        title=${host.tooltip || nothing}
        @click=${(e: MouseEvent) => host.onDisplayClick(e)}
        @dblclick=${() => host.trigger === 'dblclick' && this.startEdit()}
        @mouseenter=${() => host.trigger === 'hover' && this.startEdit()}
        @focus=${() => host.trigger === 'focus' && this.startEdit()}
        @keydown=${(e: KeyboardEvent) => host.onDisplayKey(e)}
      >
        <slot name="display"
          ><span class=${empty ? 'text empty' : 'text'}
            >${
              empty
                ? html`<slot name="empty">${host.emptyLabel}</slot>`
                : host.type === 'richtext' || host.type === 'url'
                  ? this.renderRich(shown)
                  : this.isolate(shown)
            }</span
          ></slot
        >
        ${
          host.showIcon || host.trigger === 'icon'
            ? html`<span
                class="icon"
                part="icon"
                aria-hidden="true"
                @click=${() => host.trigger === 'icon' && this.startEdit()}
                >✎</span
              >`
            : nothing
        }
      </button>
      <span id="hint" class="hint-text">${blocked || host.hint}</span>`;
  }


  private renderRich(shown: string): TemplateResult | string {
    const host = getInPlaceEditorHost(this);
    if (host.type === 'url' && host.value) {
      const href = inPlaceEditorNormalizeUrl(
        inPlaceEditorText(host.value),
        host.protocols,
      );
      return href
        ? html`<a href=${href} rel="noopener noreferrer">${shown}</a>`
        : shown;
    }
    return shown;
  }


  /** The unit select of a number field. */
  private renderUnitSelect() {
    const host = getInPlaceEditorHost(this);
    return host.units.length && host.type === 'number'
      ? html`<select
          class="field"
          aria-label=${this.unit || 'unit'}
          @change=${(e: Event) => {
            this.unit = (e.target as HTMLSelectElement).value;
          }}
        >
          ${host.units.map((u) => html`<option value=${u} ?selected=${u === this.unit}>${u}</option>`)}
        </select>`
      : nothing;
  }

  /** The save and cancel buttons. */
  private renderButtons() {
    const host = getInPlaceEditorHost(this);
    return host.showButtons
      ? html`<span class="row" part="buttons">
          <button
            type="button"
            part="save"
            @click=${() => void this.save()}
            ?disabled=${host.saving}
          >
            ${host.saveLabel || this.msg('save')}
          </button>
          <button type="button" part="cancel" @click=${() => this.cancel()}>
            ${host.cancelLabel || this.msg('cancel')}
          </button>
        </span>`
      : nothing;
  }

  private renderEditing(): TemplateResult {
    const host = getInPlaceEditorHost(this);
    const label = this.label || host.name;
    const invalid = host.errors.length > 0;
    const input = (type: string, extra: Record<string, unknown> = {}) =>
      html`<input
        class="field"
        part="editor"
        .type=${type}
        .value=${inPlaceEditorText(host.draft ?? '')}
        name=${host.name || nothing}
        form=${host.form || nothing}
        placeholder=${host.placeholder || nothing}
        maxlength=${host.maxLength !== undefined && host.type !== 'number' ? host.maxLength : nothing}
        min=${host.min ?? nothing}
        max=${host.max ?? nothing}
        step=${host.step ?? nothing}
        ?required=${host.required}
        aria-label=${label || nothing}
        aria-invalid=${invalid ? 'true' : 'false'}
        aria-describedby=${invalid ? 'err' : nothing}
        autocomplete=${extra.autocomplete ?? nothing}
        @input=${(e: Event) => this.setDraft((e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => host.onFieldKey(e)}
        @blur=${(e: FocusEvent) => host.onBlurOut(e)}
      />`;
    const slotted = this.querySelector('[slot="editor"]');
    let field: TemplateResult;
    if (host.type === 'custom' || slotted)
      field = html`<slot name="editor"></slot>`;
    else field = host.renderField(input, label, invalid);
    return html`<div class="row" part="row">
        ${field}
        ${this.renderUnitSelect()} ${this.renderButtons()}
      </div>
      ${host.counter ? host.renderCounter() : nothing}
      ${host.preview ? html`<div class="hint-text" part="preview">${host.previewTemplate ? host.previewTemplate(host.draft) : host.type === 'richtext' ? '' : inPlaceEditorMarkdown(inPlaceEditorText(host.draft))}</div>` : nothing}`;
  }
}
