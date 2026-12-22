import { liveInput } from './numeric-editing.js';
import { save } from './numeric-validation.js';
import { getText } from './numeric-state.js';
import { valueText } from './numeric-lifecycle.js';
import { renderNumericAccessories, renderNumericNotes } from './numeric-annotations.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import './numeric-format.js';
import type { NumericTextBoxHost } from './numeric-host.js';

/** Executes hasSuggestions for WarNumericTextBox. */
export function hasSuggestions(host: NumericTextBoxHost): boolean {
  return host.suggestions !== '' || (host.history && host.recent.length > 0);
}

/** Executes isRangeBar for WarNumericTextBox. */
export function isRangeBar(host: NumericTextBoxHost): boolean {
  return (
    (host.rangeBar || host.rangeBarEditable) &&
    typeof host.min === 'number' &&
    typeof host.max === 'number' &&
    host.max > host.min
  );
}

/** Executes spinner for WarNumericTextBox. */
export function renderSpinner(host: NumericTextBoxHost, direction: 1 | -1) {
  const up = direction === 1;
  const stacked = host.spinnerStyle === 'stacked';
  return html`<button
    type="button"
    part="spinner spinner-${up ? 'up' : 'down'}"
    data-testid="numeric-${up ? 'up' : 'down'}"
    tabindex="-1"
    aria-label=${getText(host, up ? 'increase' : 'decrease')}
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => !host.repeat && host.stepBy(direction)}
    @pointerdown=${() => host.repeat && host.repeater.start(direction)}
    @pointerup=${() => host.repeater.stop()}
    @pointerleave=${() => host.repeater.stop()}
    @pointercancel=${() => host.repeater.stop()}
  >
    ${stacked ? (up ? html`▲` : html`▼`) : up ? html`+` : html`&minus;`}
  </button>`;
}

/** Executes captionText for WarNumericTextBox. */
export function captionText(host: NumericTextBoxHost): string {
  const range =
    host.showRange &&
    typeof host.min === 'number' &&
    typeof host.max === 'number'
      ? `${host.display(host.min)} – ${host.display(host.max)}`
      : '';
  return [host.caption, range].filter(Boolean).join(' · ');
}

/** Computes display text, validation/warning notes, spin eligibility, and input width. */
function computeNumericRenderState(host: NumericTextBoxHost) {
  const text =
    host.draft ??
    (host.shown !== null
      ? host.display(host.shown)
      : host.focused
        ? host.editText(host.value)
        : host.display(host.value));
  const message = host.validationMessage();
  const warn = host.warningMessage();
  const failure = host.errorState
    ? getText(host, 'failure', { value: host.errorState })
    : '';
  const note = failure || message || warn || host.hint;
  const noteKind = message || failure ? 'error' : warn ? 'warning' : 'hint';
  const canEdit = !host.disabled && !host.readonly && !host.plaintext;
  const canSpin = host.showSpinners && canEdit;
  const mode = host.inputMode || (host.integer ? 'numeric' : 'decimal');
  const raised = host.focused || host.value !== null || host.draft !== null;
  const chars =
    host.digits > 0
      ? host.digits
      : host.width === 'content'
        ? Math.max(text.length, 1)
        : 0;
  // One string bound to `.style`: set through the CSS object model, and rendered on the server.
  const style = `${chars ? `inline-size:calc(${chars}ch + 1.4em);` : ''}${host.writingMode ? `writing-mode:${host.writingMode};` : ''}${host.lineHeight ? `line-height:${host.lineHeight}` : ''}`;
  const caption = captionText(host);
  return { text, message, note, noteKind, canEdit, canSpin, mode, raised, style, caption };
}

/** Handles raw input events by updating the draft and live-input checks. */
function handleNumericInputEvent(host: NumericTextBoxHost, event: Event): void {
          // Native input events stay internal; consumers read war-change.
          host.badInput = false;
          host.notice = '';
          host.draft = (event.currentTarget as HTMLInputElement).value;
          save(host);
          liveInput(host, host.draft);
}

/** Handles focus on the numeric input, preserving full selection and triggering immediate edit-text swap. */
function handleNumericInputFocus(host: NumericTextBoxHost, event: FocusEvent): void {
          const field = event.currentTarget as HTMLInputElement;
          // Tabbing in selects all; swapping to the edit text would lose it.
          const all =
            field.value !== '' &&
            field.selectionStart === 0 &&
            field.selectionEnd === field.value.length;
          host.focused = true;
          // Swap now, so a selection made right after focus() survives.
          host.performUpdate();
          if (all) field.select();
          if (host.selectOnFocus || host.cell)
            setTimeout(() => field.select(), 0);
}

/** Renders the core spinbutton `<input>` element with ARIA attributes and event handlers. */
function renderNumericInput(host: NumericTextBoxHost, text: string, mode: string, style: string, message: string, note: string, canEdit: boolean) {
  return html`
      <input
        id="field"
        data-testid="numeric-input"
        part="input"
        type="text"
        role="spinbutton"
        inputmode=${mode}
        enterkeyhint=${ifDefined(host.enterKeyHint || undefined)}
        placeholder=${ifDefined(host.placeholder || undefined)}
        autocomplete="off"
        dir=${ifDefined(host.bidi || undefined)}
        .style=${style}
        list=${ifDefined(hasSuggestions(host) ? 'suggestions' : undefined)}
        aria-busy=${ifDefined(host.pending || host.loading ? 'true' : undefined)}
        @paste=${host.handlePaste}
        .value=${text}
        ?disabled=${host.disabled || host.formDisabled}
        ?readonly=${host.readonly || host.plaintext || host.loading}
        ?required=${host.required}
        aria-label=${ifDefined(host.accessibleName || undefined)}
        aria-invalid=${ifDefined(message ? 'true' : undefined)}
        aria-describedby=${ifDefined([note || host.description ? 'description' : '', host.tooltip || host.querySelector('[slot="tooltip"]') ? 'tip' : ''].filter(Boolean).join(' ') || undefined)}
        aria-valuemin=${ifDefined(host.min)}
        aria-valuemax=${ifDefined(host.max)}
        aria-valuenow=${ifDefined(host.value ?? undefined)}
        aria-valuetext=${ifDefined(valueText(host))}
        aria-posinset=${ifDefined(host.posInSet)}
        aria-setsize=${ifDefined(host.setSize)}
        @input=${(event: Event) => handleNumericInputEvent(host, event)}
        @focus=${(event: FocusEvent) => handleNumericInputFocus(host, event)}
        @blur=${() => {
          host.commit();
          host.focused = false;
          host.touched = true;
        }}
        @wheel=${(event: WheelEvent) => {
          if (!host.wheel || !host.focused || !canEdit) return;
          event.preventDefault();
          host.stepBy(event.deltaY < 0 ? 1 : -1);
        }}
        @keydown=${host.handleKey}
      />
  `;
}

/** Renders the end adornment slot, clear button, loading/valid indicators, and spinners. */
function renderNumericTrail(host: NumericTextBoxHost, canEdit: boolean, canSpin: boolean) {
  return html`
      <slot name="end" part="adornment-end">${host.endAdornment}</slot>
      ${
        host.clearable && canEdit && host.value !== null
          ? html`<button
              type="button"
              part="clear"
              tabindex="-1"
              aria-label=${getText(host, 'clear')}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => host.clear()}
            >
              &times;
            </button>`
          : nothing
      }
      ${
        host.loading
          ? html`<span
              part="loading"
              class="loading"
              aria-hidden="true"
            ></span>`
          : nothing
      }
      ${
        host.showValid && host.valid
          ? html`<span part="valid" class="valid" aria-hidden="true"
              >&check;</span
            >`
          : nothing
      }
      ${
        canSpin && host.spinnerStyle === 'split'
          ? host.spinner(1)
          : canSpin
            ? html`<span class="spin" part="spinners"
                >${
                  host.spinnerStyle === 'stacked'
                    ? html`${host.spinner(1)}${host.spinner(-1)}`
                    : html`${host.spinner(-1)}${host.spinner(1)}`
                }</span
              >`
            : nothing
      }
  `;
}

/** Puts the text back in a field whose content no longer matches what is shown. */
function syncFieldText(host: NumericTextBoxHost, text: string): void {
  // The binding only writes when the text differs from the last render.
  const field = host.shadowRoot?.querySelector('input');
  if (field && field.value !== text) field.value = text;
}

/** Executes render for WarNumericTextBox. */
export function render(host: NumericTextBoxHost) {
  const { text, message, note, noteKind, canEdit, canSpin, mode, raised, style, caption } = computeNumericRenderState(host);
  syncFieldText(host, text);
  return html`
    ${
      host.label
        ? html`<label
            for="field"
            part="label"
            class=${host.labelPosition === 'floating' && !raised ? 'low' : ''}
            >${host.label}</label
          >`
        : nothing
    }
    <div class="row" part="row">
      ${canSpin && host.spinnerStyle === 'split' ? host.spinner(-1) : nothing}
      <slot name="start" part="adornment-start">${host.startAdornment}</slot>
      ${renderNumericInput(host, text, mode, style, message, note, canEdit)}
      ${renderNumericTrail(host, canEdit, canSpin)}
    </div>
    ${renderNumericAccessories(host, caption)}
    ${renderNumericNotes(host, message, note, noteKind)}
    <div
      class="live"
      role=${host.announceLevel === 'assertive' ? 'alert' : 'status'}
      aria-live=${host.announceLevel}
    >
      ${host.notice}
    </div>
  `;
}

// Former names, kept for deep imports.
export { renderSpinner as spinner };
