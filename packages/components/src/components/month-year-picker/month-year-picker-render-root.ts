import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerTemplateResult,
  formatPickerDisplayValue,
} from './month-year-picker-model.js';
import { html, nothing } from 'lit';
import { _resolvedDir } from './month-year-picker-nav-announce.js';
import { _handleInputChange } from './month-year-picker-grid-keyboard.js';
import { getCommitTypedInput, _handleInputKeyDown } from './month-year-picker-typed-input.js';
import { _renderMultiControl, _renderMultiPopup } from './month-year-picker-multi-keyboard-render.js';
import { _renderRangePopup } from './month-year-picker-range-pointer.js';
import { _renderSwitcher } from './month-year-picker-render-chrome.js';
import { _renderHeader } from './month-year-picker-render-header.js';
import { _renderGrid } from './month-year-picker-render-grid.js';

/** Renders the combobox text input. */
function renderInput(host: MonthYearPickerHost, ariaValLabel: string): WarMonthYearPickerTemplateResult {
  return html`
  <input
    class="myp-input"
    part="input"
    type="text"
    role="combobox"
    aria-label=${host.label || 'Month and year picker'}
    aria-expanded=${host.open ? 'true' : 'false'}
    aria-invalid=${host._inputInvalid ? 'true' : 'false'}
    aria-required=${host.required ? 'true' : nothing}
    aria-describedby=${host._inputInvalid && host._invalidMessage ? 'myp-error-msg' : nothing}
    aria-valuetext=${ariaValLabel}
    data-editable=${host.editable ? 'true' : 'false'}
    .value=${host._inputText}
    placeholder=${host.placeholder}
    ?readonly=${!host.editable || host.readOnly}
    ?disabled=${host.disabled}
    ?required=${host.required}
    @click=${applyRenderOfRenderEarly(host)}
    @input=${(e: Event) => _handleInputChange(host, e)}
    @blur=${() => {
      if (host.editable) getCommitTypedInput(host);
    }}
    @keydown=${(e: KeyboardEvent) => _handleInputKeyDown(host, e)}
  />
  `;
}

/** Renders the text input control with its clear and toggle buttons. */
function renderControl(
  host: MonthYearPickerHost,
  ariaValLabel: string,
  showClear: boolean,
): WarMonthYearPickerTemplateResult {
  return html`
    <div
      class="myp-control"
      part="control"
      data-invalid=${host._inputInvalid ? 'true' : 'false'}
    >
      ${renderInput(host, ariaValLabel)}
      ${
        applyRenderForRender(showClear, host)
      }
      <button
        type="button"
        class="myp-icon-btn"
        data-action="toggle"
        aria-label=${host.open ? 'Close picker' : 'Open picker'}
        ?disabled=${host.disabled || host.readOnly}
        @click=${() => {
          if (host.open) host.hide('toggle');
          else host.show();
        }}
      >
        ▾
      </button>
    </div>
  `;
}

/** Executes render for WarMonthYearPicker. */
export function render(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult {
  const { resolvedDir, ariaValLabel, showClear, showPopup } = computeActiveVal(host);
  return html`
    <div class="kit myp-root" lang=${host.locale || nothing} dir=${resolvedDir}>
      ${
        host.inline
          ? nothing
          : host.selectionMode === 'multiple'
            ? _renderMultiControl(host)
            : renderControl(host, ariaValLabel, showClear)
      }
      ${
        applyRenderOfRenderLate(host)
      }
      ${
        applyRender(showPopup, host)
      }
    </div>
  `;
}

/** Applies render of render late for render. */
function applyRenderOfRenderLate(host: MonthYearPickerHost) {
  return host._inputInvalid && host._invalidMessage
    ? html`<div id="myp-error-msg" class="myp-error" role="alert">
              ${host._invalidMessage}
            </div>`
    : nothing;
}

/** Applies render of render early for render. */
function applyRenderOfRenderEarly(host: MonthYearPickerHost) {
  return () => {
    if (!host.open && !host.disabled && !host.readOnly) {
      host.show();
    }
  };
}

/** Applies render for render for render. */
function applyRenderForRender(showClear: boolean, host: MonthYearPickerHost) {
  return showClear
    ? html`
                          <button
                            type="button"
                            class="myp-icon-btn"
                            data-action="clear"
                            aria-label="Clear selection"
                            @click=${() => host.clear()}
                          >
                            &times;
                          </button>
                        `
    : nothing;
}

/** Computes active val for render. */
function computeActiveVal(host: MonthYearPickerHost) {
  const activeVal = host._activeValue();
  const showClear = host.clearable && activeVal !== null && !host.disabled && !host.readOnly;
  const showPopup = host.inline || host.open;
  const ariaValLabel = activeVal
    ? formatPickerDisplayValue(
      activeVal,
      host.fiscalYearLabelFormatter,
      host._fiscalConfig()
    )
    : '';

  const resolvedDir = _resolvedDir(host);
  return { resolvedDir, ariaValLabel, showClear, showPopup };
}

/** Applies render for render. */
function applyRender(showPopup: boolean, host: MonthYearPickerHost) {
  return showPopup
    ? html`
              <div
                class="myp-popup"
                part="popup"
                data-inline=${host.inline ? 'true' : 'false'}
                data-range-invalid=${host._rangeInvalid ? 'true' : 'false'}
              >
                ${host.selectionMode === 'range'
        ? _renderRangePopup(host)
        : host.selectionMode === 'multiple'
          ? _renderMultiPopup(host)
          : html`
                          ${host.modeSwitcherPosition === 'top'
              ? _renderSwitcher(host)
              : nothing}
                          ${_renderHeader(host)} ${_renderGrid(host)}
                          ${host.modeSwitcherPosition === 'bottom'
              ? _renderSwitcher(host)
              : nothing}
                        `}
              </div>
            `
    : nothing;
}
