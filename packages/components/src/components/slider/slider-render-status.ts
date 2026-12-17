import { html, nothing, render } from 'lit';
import {
  formatRemainingDuration,
  type WarSliderKeymapEntry,
} from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import type { WarSlider } from './war-slider.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { getTestId } from './slider-reliability-ops.js';

/** Renders validation, warning, loading/error, pending, schedule, link, and keyboard-alternatives panels. */
export function renderStatusPanels(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
) {
  const {
    min,
    max,
    accessibleName,
    showBubble,
    keymapEntries,
    decDisabled,
    incDisabled,
    resolvedLoadingLabel,
  } = core;
  const { isBusyState, shownErrors, activeWarnings, effectiveErrorText } = data;
  return html`
    ${
      shownErrors.length > 0
        ? html`<div
            class="validation-error"
            part="validation-error"
            data-testid=${getTestId(host, 'validation-error')}
            id=${host.errorId}
            role="alert"
          >
            ${shownErrors.map((msg) => html`<span>${msg}</span>`)}
          </div>`
        : nothing
    }
    ${renderStatusPanelsPart3(activeWarnings, host)}
    ${renderStatusPanelsPart2(isBusyState, host, resolvedLoadingLabel, effectiveErrorText)}
    ${
      host.isPendingState
        ? html`<div
            class="pending-status"
            part="pending-status"
            id=${host.pendingStatusId}
            role="status"
            aria-live="polite"
          >
            ${host.getMessage('sliderPending')}
          </div>`
        : nothing
    }
    ${renderStatusPanelsPart4(host)} ${renderStatusPanelsPart1(host)}
    ${renderStatusPanelsPart5(host, accessibleName, min, max, decDisabled, incDisabled, showBubble, keymapEntries)}
  `;
}

/** Runs part 5 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart5(
  host: SliderHost,
  accessibleName: string,
  min: number,
  max: number,
  decDisabled: boolean,
  incDisabled: boolean,
  showBubble: boolean,
  keymapEntries: WarSliderKeymapEntry[],
): any {
  return host.keyboardAlternatives || host.showKeymap
    ? (host
        .feature<typeof import('./features/keyboard-alternatives.js')>(
          'keyboardAlternatives',
        )
        ?.renderKeyboardAlternatives(host as unknown as WarSlider, {
          accessibleName,
          min,
          max,
          decDisabled,
          incDisabled,
          showBubble,
          keymapEntries,
        }) ?? nothing)
    : nothing;
}

/** Runs part 4 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart4(host: SliderHost): any {
  return host.isScheduleActive
    ? html`<div
        class="schedule-row"
        part="schedule-status"
        id=${host.scheduleStatusId}
        role="status"
        aria-live="polite"
      >
        <span
          >${host.scheduleLabel ? `${host.scheduleLabel}: ` : ''}${host.getMessage(
            'sliderScheduleActive',
            { remaining: formatRemainingDuration(host.scheduleRemainingMs) },
          )}</span
        >
        <button
          type="button"
          class="action-btn"
          part="schedule-cancel"
          @click=${() => host.cancelSchedule(true)}
        >
          ${host.getMessage('sliderScheduleCancel')}
        </button>
      </div>`
    : nothing;
}

/** Runs part 3 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart3(
  activeWarnings: string[],
  host: SliderHost,
): any {
  return activeWarnings.length > 0
    ? html`<div
        class="warning-row"
        part="warning"
        id=${host.warningId}
        role="status"
        aria-live="polite"
      >
        <span>${activeWarnings[0]}</span>
        ${
          host.warnSuggestion
            ? html`<span class="warning-suggestion"
                >${host.warnSuggestion}</span
              >`
            : nothing
        }
        ${
          host.warnConfirmable
            ? html`<button
                type="button"
                class="warning-confirm"
                part="warning-confirm"
                @click=${() => host.confirmWarning()}
              >
                ${host.getMessage('sliderWarningConfirm')}
              </button>`
            : nothing
        }
      </div>`
    : nothing;
}

/** Runs part 2 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart2(
  isBusyState: boolean,
  host: SliderHost,
  resolvedLoadingLabel: string,
  effectiveErrorText: string,
): any {
  return isBusyState || host.isValidating
    ? html`<div
        class="loader-row"
        id=${host.loadingId}
        role="status"
        aria-live="polite"
      >
        <span class="loader" part="loader" aria-hidden="true"></span>
        <span part="loading-status" data-testid=${getTestId(host, 'loading')}
          >${
            host.isValidating
              ? host.getMessage('sliderValidating')
              : host.isDebouncing &&
                  !host.loading &&
                  !host.busy &&
                  !host.isSubmitting
                ? host.getMessage('sliderDebouncing')
                : resolvedLoadingLabel
          }</span
        >
      </div>`
    : effectiveErrorText
      ? html`<div
          class="error-row"
          part="error"
          data-testid=${getTestId(host, 'error')}
          id=${host.loadingId}
          role="alert"
        >
          <span>${effectiveErrorText}</span>
          <button
            type="button"
            class="retry-btn"
            part="retry-button"
            data-testid=${getTestId(host, 'retry')}
            @click=${() => host.retry()}
          >
            ${host.getMessage('sliderRetry')}
          </button>
        </div>`
      : host.submitStatus === 'success' && host.submitMessage
        ? html`<p
            class="submit-status"
            part="submit-status"
            role="status"
            aria-live="polite"
          >
            ${host.submitMessage}
          </p>`
        : nothing;
}

/** Runs part 1 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart1(host: SliderHost): any {
  return host.linkMessage
    ? html`<p
        class="link-note"
        part="link-status"
        id=${host.linkStatusId}
        role="status"
        aria-live="polite"
      >
        ${
          host.isPendingState
            ? html`<div
                class="pending-status"
                part="pending-status"
                id=${host.pendingStatusId}
                role="status"
                aria-live="polite"
              >
                ${host.getMessage('sliderPending')}
              </div>`
            : nothing
        }
        ${renderStatusPanelsPart6(host)} ${host.linkMessage}
      </p>`
    : nothing;
}

/** Runs part 6 of renderStatusPanels, split out to keep each function short. */
function renderStatusPanelsPart6(host: SliderHost): any {
  return host.isScheduleActive
    ? html`<div
        class="schedule-row"
        part="schedule-status"
        id=${host.scheduleStatusId}
        role="status"
        aria-live="polite"
      >
        <span
          >${host.scheduleLabel ? `${host.scheduleLabel}: ` : ''}${host.getMessage(
            'sliderScheduleActive',
            { remaining: formatRemainingDuration(host.scheduleRemainingMs) },
          )}</span
        >
        <button
          type="button"
          class="action-btn"
          part="schedule-cancel"
          @click=${() => host.cancelSchedule(true)}
        >
          ${host.getMessage('sliderScheduleCancel')}
        </button>
      </div>`
    : nothing;
}
