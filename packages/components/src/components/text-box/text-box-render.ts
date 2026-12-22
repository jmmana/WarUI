import { warn } from './text-box-warnings.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { resolvePlacement } from './text-box-layout.js';
import type { TextBoxHost } from './text-box-host.js';

/** Executes renderInput for WarTextBox. @exception default-path */
export function renderInput(host: TextBoxHost, id: string, name: string | null, invalid: boolean, message: string, describedBy: string,) {
  return html`<input
    id=${id}
    part="input"
    type=${host.inputType}
    .value=${host.composing ? (host.inputElement?.value ?? '') : host.shownText}
    placeholder=${ifDefined(host.placeholder || host.maskHint)}
    enterkeyhint=${ifDefined((host.enterKeyHint || undefined) as 'enter' | undefined)}
    spellcheck=${ifDefined(host.spellCheck || undefined)}
    autocapitalize=${ifDefined(host.autocapitalize || undefined)}
    ?autofocus=${host.autofocus}
    list=${ifDefined(host.suggestions ? `${id}-list` : undefined)}
    autocomplete=${ifDefined((host.autocomplete || undefined) as AutoFill | undefined)}
    inputmode=${ifDefined((host.inputMode || undefined) as 'text' | undefined)}
    pattern=${ifDefined(host.pattern || undefined)}
    ?required=${host.required}
    ?disabled=${host.blocked}
    ?readonly=${host.readonly}
    aria-label=${ifDefined(name || undefined)}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
    aria-errormessage=${ifDefined(message ? `${id}-error` : undefined)}
    aria-describedby=${ifDefined(describedBy || undefined)}
    @animationstart=${host.autofillStart}
    @input=${host.handleInput}
    @focus=${host.handleFocus}
    @paste=${host.handlePaste}
    dir=${ifDefined(host.textDirection || (host.rewrites && host.maskType !== 'number' ? 'ltr' : undefined))}
    @keydown=${host.handleKey}
    @blur=${host.handleBlur}
    @compositionstart=${() => {
      host.composing = true;
    }}
    @compositionend=${host.compositionEnd}
  />`;
}

/** Renders the label row (label, required or optional mark, info hint) and the open hint text. @exception default-path */
function renderLabelRow(host: TextBoxHost, id: string, hidden: boolean) {
  return host.label
        ? html`<div class="label-row">
              <label
                class=${hidden ? 'hidden' : ''}
                id=${`${id}-label`}
                part="label"
                for=${id}
                >${host.label}${
                  host.required
                    ? html`<span aria-hidden="true"> *</span>`
                    : host.showOptional
                      ? html`<span class="optional">
                          ${host.localize.message('textBoxOptional')}</span
                        >`
                      : nothing
                }</label
              >${
                host.infoHint
                  ? html`<button
                      type="button"
                      class="action"
                      part="info-hint"
                      style="pointer-events:auto"
                      aria-label=${`About ${host.label}`}
                      aria-expanded=${String(host.hintOpen)}
                      @click=${() => {
                        host.hintOpen = !host.hintOpen;
                      }}
                      @keydown=${(event: KeyboardEvent) => {
                        if (event.key === 'Escape') host.hintOpen = false;
                      }}
                    >
                      <span aria-hidden="true">ⓘ</span>
                    </button>`
                  : nothing
              }
            </div>
            ${host.hintOpen ? html`<div class="hint-text" part="info-text" role="note">${host.infoHint}</div>` : nothing}`
        : nothing;
}

/** Renders the error live region with one message or the full error list. @exception default-path */
function renderErrorBox(host: TextBoxHost, id: string, message: string) {
  return html`<div id=${`${id}-error`} class="error" part="error" role="alert">
      ${
        message && host.messageDisplay === 'all' && host.errors.length > 1
          ? html`<ul role="list">
              ${host.errors.map((item) => html`<li>${item}</li>`)}
            </ul>`
          : message
            ? html`<span aria-hidden="true">⚠ </span>${message}`
            : nothing
      }
    </div>`;
}

/** Renders the field group: prefix and suffix, the input or textarea, spinner and actions. */
function renderFieldGroup(
  host: TextBoxHost,
  id: string,
  name: string | null,
  invalid: boolean,
  message: string,
  describedBy: string,
) {
  return html`
    <div class="group" part="group">
      <slot name="before"></slot>
      <div
        class="field"
        @click=${host.focusFromArea}
        part="field"
        ?data-invalid=${invalid}
        ?data-disabled=${host.blocked}
        ?data-readonly=${host.readonly}
      >
        ${host.prefixText ? html`<bdi class="affix" part="prefix-text">${host.prefixText}</bdi>` : nothing}
        <slot name="prefix"></slot>
        ${host.multiline ? host.renderFeature('multiline', id, name, invalid, message, describedBy) : host.renderInput(id, name, invalid, message, describedBy)}
        ${host.loading ? html`<span class="spinner" part="spinner" role="status" aria-label=${host.localize.message('textBoxLoading')}></span>` : nothing}
        ${host.renderFeature('actions', 'start')}
        ${host.suffixText ? html`<bdi class="affix" part="suffix-text">${host.suffixText}</bdi>` : nothing}
        ${host.renderFeature('actions', 'end', invalid)}
        <slot name="suffix"></slot>
      </div>
      <slot name="after"></slot>
    </div>
  `;
}

/** Joins the ids of the error, helper and external description nodes. @exception default-path */
function formatDescribedBy(
  host: TextBoxHost,
  id: string,
  message: string,
  external: string,
): string {
  return [
    message && `${id}-error`,
    host.helperText && `${id}-helper`,
    external && `${id}-external`,
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes render for WarTextBox. @exception default-path */
export function render(host: TextBoxHost) {
  const id = host.inputId || host.uid;
  // aria-labelledby and aria-describedby cannot cross the shadow root.
  const name = host.referencedText(host.hostLabelledBy) || host.hostLabel;
  const external = host.referencedText(host.hostDescribedBy);
  if (!name && !host.label && !host.warnedName) {
    host.warnedName = true;
    warn('needs a label or aria-label; a placeholder is not a name.');
  }
  const invalid = host.showsInvalid;
  const message = invalid ? host.validationMessage : '';
  const describedBy = formatDescribedBy(host, id, message, external);
  const hidden = host.labelPlacement === 'hidden' || host.visuallyHiddenLabel;
  const placement = resolvePlacement(host.labelPlacement, host.narrow);
  const floated =
    placement === 'floating' && (host.focused || Boolean(host.text));
  return html`<div
    class="root"
    data-placement=${placement}
    ?data-floated=${floated}
    style=${ifDefined(host.labelWidth ? `--war-textbox-label-width:${host.labelWidth}` : undefined)}
  >
    ${renderLabelRow(host, id, hidden)}
    ${renderFieldGroup(host, id, name, invalid, message, describedBy)}
    <span class="hidden" part="announcer" role="status"
      >${host.announcement}</span
    >
    ${renderErrorBox(host, id, message)}
    ${host.renderFeature('validation')}
    ${host.renderFeature('suggestions', 'hint', id)}
    ${host.renderFeature('autofill')}
    ${host.renderFeature('suggestions', 'list', id)}
    ${host.counter ? host.renderFeature('counter', id, host.localize.locale) : nothing}
    ${
      host.helperText
        ? html`<div id=${`${id}-helper`} class="helper" part="helper">
            ${host.helperText}
          </div>`
        : nothing
    }
    ${
      external
        ? html`<span id=${`${id}-external`} class="hidden">${external}</span>`
        : nothing
    }
  </div>`;
}
