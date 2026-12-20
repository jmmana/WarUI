import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { rangeLength } from './range-selection.js';
import { getShowsProblem, handleProblem } from './date-time-picker-validation.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { getMultiplePeriods, handlePeriodText } from './date-time-picker-periods.js';
import { formatDay, formatMs } from './date-time-picker-formatting.js';
import { handleRangeText } from './date-time-picker-range-values.js';
import { renderRangeInputs } from './date-time-picker-range-render.js';
import { getSegmented, renderSegments } from './date-time-picker-segments.js';
import { getNative, handleAccessibleName, handleAutoPlaceholder, handleHintText, handleNativeType, handleNativeValue, handlePreviewText } from './date-time-picker-native-input.js';
import { handleRelativeText } from './date-time-picker-relative-dates.js';
import { renderComparison } from './date-time-picker-comparison.js';
import { renderAsyncStatus } from './date-time-picker-render-slots.js';
import { renderPanel } from './date-time-picker-render-panel.js';
import { handlePopupMounted } from './date-time-picker-popup.js';

export let nextId = 0;

/** Returns the next unique id number for a date time picker instance. */
export function getNextDateTimePickerId(): number { return ++nextId; }

/** Executes render for WarDateTimePicker. */
export function render(host: DateTimePickerHost) {
  const model = host.model;
  const validity = model?.validity;
  const problem = handleProblem(host);
  const ranged = host.selection === 'range';
  const invalid =
    host.invalid ||
    (getShowsProblem(host) &&
      (problem !== undefined ||
        (host.submitted && validity?.valueMissing === true) ||
        (!ranged &&
          (validity?.badInput === true ||
            validity?.rangeUnderflow === true ||
            validity?.rangeOverflow === true))));
  const popup = host.display === 'popup';
  const panelId = `${host.id || host.uid}-panel`;
  const desktop = host.resolvedVariant === 'desktop';
  const text =
    host.editing ??
    (getMultiple(host)
      ? host.getSelectedDates()
          .map((d) =>
            getMultiplePeriods(host) ? handlePeriodText(host, d) : formatDay(host, d),
          )
          .join(', ')
      : ranged
        ? handleRangeText(host)
        : (model?.invalid?.text ?? formatMs(host, model?.displayMs ?? null)));
  const hintId = `${host.id || host.uid}-hint`;
  const errorId = `${host.id || host.uid}-error`;
  const message =
    host.errorMessage ??
    problem?.message ??
    (host.errorMessages ? host.validationMessage : undefined);
  const showError = invalid && !!message;
  const descriptionId = `${host.id || host.uid}-description`;
  const selected = model?.displayMs ?? null;
  const triggerName =
    host.triggerAriaLabel ??
    host.ariaLabels?.trigger ??
    host.getUi('open', 'Open calendar');
  const describedBy =
    [
      host.description ? descriptionId : '',
      host.showFormatHint ? hintId : '',
      showError ? errorId : '',
    ]
      .filter((s) => s !== '')
      .join(' ') || undefined;
  const inputId = `${host.id || host.uid}-input`;
  const labelText = host.label
    ? html`<label
        part="label"
        dir=${ifDefined(host.textDir === 'auto' ? 'auto' : undefined)}
        for=${inputId}
        @click=${host.onLabelClick}
        >${host.label}</label
      >`
    : nothing;
  const field =
    ranged && host.rangeInputs
      ? renderRangeInputs(host)
      : getSegmented(host)
        ? renderSegments(host, invalid, describedBy)
        : getNative(host)
          ? html`<input
              part="input"
              id=${inputId}
              type=${handleNativeType(host)}
              aria-label=${ifDefined(handleAccessibleName(host))}
              aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
              .value=${handleNativeValue(host, model?.displayMs ?? null)}
              ?disabled=${host.off}
              ?readonly=${host.readonly}
              @change=${host.onNativeChange}
            />`
          : html`<input
              part="input"
              id=${inputId}
              type="text"
              aria-label=${ifDefined(handleAccessibleName(host))}
              aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
              aria-required=${ifDefined(host.required ? 'true' : undefined)}
              aria-haspopup=${ifDefined(popup ? 'dialog' : undefined)}
              autocomplete=${host.autocomplete}
              dir=${ifDefined(host.inputDir)}
              inputmode=${ifDefined(host.pickerOnly ? 'none' : host.inputModeHint)}
              enterkeyhint=${ifDefined(host.enterKeyHint || undefined)}
              aria-describedby=${ifDefined(describedBy)}
              placeholder=${host.placeholder === 'auto' ? handleAutoPlaceholder(host) : host.placeholder}
              .value=${text}
              ?disabled=${host.off}
              ?readonly=${getMultiple(host) || host.readonly || !host.allowTyping || !host.inputEditable || !!host.pickerOnly}
              @input=${host.onInput}
              @compositionend=${host.onInput}
              @focus=${host.onInputFocus}
              @keydown=${host.onKeydown}
              @blur=${host.onBlur}
              @paste=${host.onPaste}
              @click=${host.onInputClick}
            />`;
  const hint = host.showFormatHint
    ? html`<div part="hint" id=${hintId} data-position=${host.hintPosition}>
        ${handleHintText(host)}
      </div>`
    : nothing;
  const error = showError
    ? html`<div part="error" id=${errorId} role="alert">${message}</div>`
    : nothing;
  const live =
    host.announce || host.rangeAnnouncements
      ? html`<div
          part="live"
          role="status"
          aria-live=${host.liveRegionPoliteness}
          aria-atomic="true"
        >
          ${host.live}
        </div>`
      : nothing;
  const input = html`${labelText}
    <div part="base" ?data-invalid=${invalid}>
      ${field}
      ${
        host.clearable &&
        model &&
        !host.locked &&
        (host.clearButtonVisibility === 'always' ||
          (getMultiple(host)
            ? !!host.selectedDates?.length
            : ranged
              ? !!host.rangeValue?.start
              : !model.isEmpty))
          ? html`<button
              part="clear"
              type="button"
              data-visibility=${host.clearButtonVisibility}
              aria-label=${host.clearButtonLabel ?? host.ariaLabels?.clear ?? host.getUi('clear', 'Clear')}
              @click=${host.onClear}
            >
              ${host.icons?.clear ?? '×'}
            </button>`
          : nothing
      }
      ${
        popup && !getNative(host) && host.showTriggerIcon !== false
          ? html`<button
              part="trigger"
              type="button"
              aria-label=${selected === null ? triggerName : `${triggerName}, ${formatMs(host, selected)}`}
              aria-haspopup="dialog"
              aria-expanded=${host.open ? 'true' : 'false'}
              aria-controls=${panelId}
              ?disabled=${host.off || host.readonly}
              @click=${() => {
                host.pendingFocus = !host.open;
                host.toggle();
              }}
            >
              ${host.icons?.trigger ?? '▾'}
            </button>`
          : nothing
      }
      ${host.hintPosition === 'inline-suffix' ? hint : nothing}
    </div>
    ${
      host.description
        ? html`<div
            part="description"
            dir=${ifDefined(host.textDir === 'auto' ? 'auto' : undefined)}
            id=${descriptionId}
          >
            ${host.description}
          </div>`
        : nothing
    }
    ${host.hintPosition === 'below' ? hint : nothing}
    ${
      host.relativeLabel
        ? html`<div part="relative">${handleRelativeText(host)}</div>`
        : nothing
    }
    ${
      host.localizedUi &&
      ranged &&
      host.rangeValue?.start &&
      host.rangeValue.end
        ? html`<div part="range-count" role="status">
            ${host.text('selectedDays', { count: rangeLength(host.rangeValue.start, host.rangeValue.end, host.rangeUnit ?? 'days') })}
          </div>`
        : nothing
    }
    ${
      host.parsePreview
        ? html`<div part="parse-preview" role="status">
            ${handlePreviewText(host)}
          </div>`
        : nothing
    }
    ${host.renderFeature('zones')} ${renderComparison(host)} ${error}
    ${renderAsyncStatus(host)} ${live}`;
  if (!popup)
    return html`<div
      part="inline"
      role="group"
      aria-label=${ifDefined(handleAccessibleName(host))}
    >
      ${host.showInput ? input : nothing} ${host.renderChips()}
      ${renderPanel(host)}
    </div>`;
  return html`${input}
    <div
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
          ? renderPanel(host)
          : nothing
      }
      ${host.showArrow ? html`<span part="arrow" aria-hidden="true"></span>` : nothing}
      ${
        host.discardAsk
          ? html`<div part="discard" role="alertdialog">
              <span
                >${host.getUi('discardPrompt', 'Discard your changes?')}</span
              >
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
            </div>`
          : nothing
      }
    </div>
    <dialog
      part="sheet"
      data-presentation=${host.mobilePresentation}
      aria-label=${host.label || host.getUi('choose', 'Choose date')}
      hidden
    >
      ${host.open && !desktop && !getNative(host) ? renderPanel(host) : nothing}
    </dialog>`;
}
