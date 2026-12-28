import { getSelectionMode } from './date-time-picker-multi-select.js';
import { getRangeLimits } from './range-limits.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { rangeLength } from './range-selection.js';
import { handleProblem } from './date-time-picker-validation.js';
import { canShowClear, isFieldInvalid, renderClearButton, renderField, renderTriggerButton } from './date-time-picker-render-field.js';
import { getExternalDescription, getNative, handleAccessibleName, handleHintText, handlePreviewText } from './date-time-picker-native-input.js';
import { handleRelativeText } from './date-time-picker-relative-dates.js';
import { renderComparison } from './date-time-picker-comparison.js';
import { renderPanelError, renderPanelSlot } from './date-time-picker-panel-loader.js';
import { handlePopupMounted } from './date-time-picker-popup.js';

export let nextId = 0;

/** Returns the next unique id number for a date time picker instance. */
export function getNextDateTimePickerId(): number { return ++nextId; }

/** Renders the description line under the field. */
function renderDescription(host: DateTimePickerHost, descriptionId: string) {
  return html`<div
    part="description"
    dir=${ifDefined(host.textDir === 'auto' ? 'auto' : undefined)}
    id=${descriptionId}
  >
    ${host.description}
  </div>`;
}

/** Renders the label, field, hint, description and status lines. */
function renderInputBlock(host: DateTimePickerHost, ids: PickerIds) {
  const problem = handleProblem(host);
  const invalid = isFieldInvalid(host, problem);
  const message =
    (host.formError || undefined) ??
    host.errorMessage ??
    problem?.message ??
    (host.errorMessages ? host.validationMessage : undefined);
  const showError = invalid && !!message;
  const external = getExternalDescription(host);
  const describedBy =
    [
      host.description ? ids.description : '',
      host.showFormatHint ? ids.hint : '',
      external ? `${ids.description}-app` : '',
      showError ? ids.error : '',
    ]
      .filter((s) => s !== '')
      .join(' ') || undefined;
  const hint = host.showFormatHint
    ? html`<div part="hint" id=${ids.hint} data-position=${host.hintPosition}>
        ${handleHintText(host)}
      </div>`
    : nothing;
  const popup = host.display === 'popup';
  return html`${host.label
      ? html`<label
          part="label"
          dir=${ifDefined(host.textDir === 'auto' ? 'auto' : undefined)}
          for=${ids.input}
          @click=${host.onLabelClick}
          >${host.label}</label
        >`
      : nothing}
    <div part="base" ?data-invalid=${invalid}>
      ${renderField(host, invalid, ids.input, describedBy, ids.panel)}
      ${canShowClear(host) ? renderClearButton(host) : nothing}
      ${popup && !getNative(host) && host.showTriggerIcon !== false ? renderTriggerButton(host, ids.panel) : nothing}
      ${host.hintPosition === 'inline-suffix' ? hint : nothing}
    </div>
    ${host.description ? renderDescription(host, ids.description) : nothing}
    ${external
      ? html`<span id="${ids.description}-app" hidden>${external}</span>`
      : nothing}
    ${host.hintPosition === 'below' ? hint : nothing}
    ${renderInputStatus(host)}
    ${host.renderFeature('zones')} ${renderComparison(host)}
    ${showError ? html`<div part="error" id=${ids.error} role="alert">${message}</div>` : nothing}
    ${renderAsyncStatus(host)} ${renderLiveRegion(host)}`;
}

/** Renders the relative text, range count and parse preview. */
function renderInputStatus(host: DateTimePickerHost) {
  return html`${
      host.relativeLabel
        ? html`<div part="relative">${handleRelativeText(host)}</div>`
        : nothing
    }
    ${
      host.localizedUi &&
      getSelectionMode(host) === 'range' &&
      host.rangeValue?.start &&
      host.rangeValue.end
        ? html`<div part="range-count" role="status">
            ${host.text('selectedDays', { count: rangeLength(host.rangeValue.start, host.rangeValue.end, getRangeLimits(host).unit) })}
          </div>`
        : nothing
    }
    ${
      host.parsePreview
        ? html`<div part="parse-preview" role="status">
            ${handlePreviewText(host)}
          </div>`
        : nothing
    }`;
}

/** Renders the screen reader live region. */
function renderLiveRegion(host: DateTimePickerHost) {
  // An app-wide announcer speaks instead of this region.
  return !host.announcer && (host.speaks || host.announce || host.rangeAnnouncements || host.typeToJump)
    ? html`<div
        part="live"
        role="status"
        aria-live=${host.liveRegionPoliteness}
        aria-atomic="true"
      >
        ${host.live}
      </div>`
    : nothing;
}

/** Renders the pending or failed state of the async time check. */
export function renderAsyncStatus(host: DateTimePickerHost) {
  const check = host.timeCheck;
  if (check.pending)
    return html`<span part="pending" role="status" aria-live="polite"
      >${host.getUi('checking', 'Checking host time…')}</span
    >`;
  if (check.failed && check.message && host.asyncFailure === 'allow')
    return html`<div part="async-note" role="status">
      ${check.message}
      <button
        type="button"
        part="retry"
        @click=${() => {
          host.retryValidation();
        }}
      >
        ${host.getUi('retry', 'Retry')}
      </button>
    </div>`;
  return nothing;
}

/** Renders the discard confirmation of the popup. */
function renderDiscardAsk(host: DateTimePickerHost) {
  return html`<div part="discard" role="alertdialog">
    <span>${host.getUi('discardPrompt', 'Discard your changes?')}</span>
    <button
      type="button"
      part="discard-confirm"
      @click=${host.discardConfirm}
    >
      ${host.getUi('discard', 'Discard')}
    </button>
    <button
      type="button"
      part="discard-cancel"
      @click=${host.discardCancel}
    >
      ${host.getUi('keepEditing', 'Keep editing')}
    </button>
  </div>`;
}

/** Renders the popup panel and the mobile sheet. */
function renderPopupBlock(host: DateTimePickerHost, panelId: string) {
  const desktop = host.resolvedVariant === 'desktop';
  return html`<div
      part="popup"
      data-animation=${ifDefined(host.popupAnimation)}
      data-modal=${ifDefined(host.modalPopup ? 'true' : undefined)}
      data-backdrop=${ifDefined(host.backdrop ? 'true' : undefined)}
      aria-modal=${ifDefined(host.modalPopup ? 'true' : undefined)}
      id=${panelId}
      @keydown=${host.onPopupTrap}
      role=${host.popupType === 'listbox' ? 'listbox' : 'dialog'}
      aria-label=${ifDefined(host.dialogLabel ? undefined : host.label || host.getUi('choose', 'Choose date'))}
      aria-labelledby=${ifDefined(host.dialogLabel ? `${panelId}-title` : undefined)}
      hidden
    >
      ${host.dialogLabel ? html`<h2 id="${panelId}-title" part="dialog-title" class="sr-only">${host.dialogLabel}</h2>` : nothing}
      ${
        handlePopupMounted(host) && desktop && !getNative(host)
          ? renderPanelSlot(host)
          : nothing
      }
      ${host.showArrow ? html`<span part="arrow" aria-hidden="true"></span>` : nothing}
      ${host.discardAsk ? renderDiscardAsk(host) : nothing}
    </div>
    <dialog
      part="sheet"
      data-presentation=${host.mobilePresentation}
      aria-label=${host.label || host.getUi('choose', 'Choose date')}
      hidden
    >
      ${host.open && !desktop && !getNative(host) ? renderPanelSlot(host) : nothing}
    </dialog>`;
}

interface PickerIds {
  input: string;
  hint: string;
  error: string;
  description: string;
  panel: string;
}

/** Executes render for WarDateTimePicker. */
export function render(host: DateTimePickerHost) {
  const base = host.id || host.uid;
  const ids: PickerIds = {
    input: `${base}-input`,
    hint: `${base}-hint`,
    error: `${base}-error`,
    description: `${base}-description`,
    panel: `${base}-panel`,
  };
  const input = renderInputBlock(host, ids);
  if (host.display !== 'popup')
    return html`<div
      part="inline"
      role="group"
      aria-label=${ifDefined(handleAccessibleName(host))}
    >
      ${host.showInput ? input : renderLiveRegion(host)} ${renderPanelError(host)}
      ${host.renderChips()}
      ${renderPanelSlot(host)}
    </div>`;
  return html`${input}${renderPanelError(host)}${renderPopupBlock(host, ids.panel)}`;
}
