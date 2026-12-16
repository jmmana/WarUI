import { html, nothing, render } from 'lit';
import { formatRemainingDuration } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import type { WarSlider } from './war-slider.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';

/** Renders validation, warning, loading/error, pending, schedule, link, and keyboard-alternatives panels. */
export function renderStatusPanels(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext) {
  const {
    min, max, accessibleName, showBubble, keymapEntries,
    decDisabled, incDisabled, resolvedLoadingLabel,
  } = core;
  const { isBusyState, shownErrors, activeWarnings, effectiveErrorText } = data;
  return html`
      ${shownErrors.length > 0
        ? html`<div
            class="validation-error"
            part="validation-error"
            data-testid=${host.tid('validation-error')}
            id=${host.errorId}
            role="alert"
          >
            ${shownErrors.map((msg) => html`<span>${msg}</span>`)}
          </div>`
        : nothing}

      ${activeWarnings.length > 0
        ? html`<div
            class="warning-row"
            part="warning"
            id=${host.warningId}
            role="status"
            aria-live="polite"
          >
            <span>${activeWarnings[0]}</span>
            ${host.warnSuggestion
              ? html`<span class="warning-suggestion"
                  >${host.warnSuggestion}</span
                >`
              : nothing}
            ${host.warnConfirmable
              ? html`<button
                  type="button"
                  class="warning-confirm"
                  part="warning-confirm"
                  @click=${() => host.confirmWarning()}
                >
                  ${host.message('sliderWarningConfirm')}
                </button>`
              : nothing}
          </div>`
        : nothing}

      ${isBusyState || host.validating
        ? html`<div
            class="loader-row"
            id=${host.loadingId}
            role="status"
            aria-live="polite"
          >
            <span class="loader" part="loader" aria-hidden="true"></span>
            <span part="loading-status" data-testid=${host.tid('loading')}
              >${host.validating
                ? host.message('sliderValidating')
                : host.debouncing && !host.loading && !host.busy && !host.submitting
                  ? host.message('sliderDebouncing')
                  : resolvedLoadingLabel}</span
            >
          </div>`
        : effectiveErrorText
          ? html`<div
              class="error-row"
              part="error"
              data-testid=${host.tid('error')}
              id=${host.loadingId}
              role="alert"
            >
              <span>${effectiveErrorText}</span>
              <button
                type="button"
                class="retry-btn"
                part="retry-button"
                data-testid=${host.tid('retry')}
                @click=${() => host.retry()}
              >
                ${host.message('sliderRetry')}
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
            : nothing}

      ${host.isPendingState
        ? html`<div
            class="pending-status"
            part="pending-status"
            id=${host.pendingStatusId}
            role="status"
            aria-live="polite"
          >
            ${host.message('sliderPending')}
          </div>`
        : nothing}

      ${host.scheduleActive
        ? html`<div
            class="schedule-row"
            part="schedule-status"
            id=${host.scheduleStatusId}
            role="status"
            aria-live="polite"
          >
            <span
              >${host.scheduleLabel ? `${host.scheduleLabel}: ` : ''}${host.message(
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
              ${host.message('sliderScheduleCancel')}
            </button>
          </div>`
        : nothing}

      ${host.linkMessage
        ? html`<p
            class="link-note"
            part="link-status"
            id=${host.linkStatusId}
            role="status"
            aria-live="polite"
          >
            ${host.isPendingState
        ? html`<div
            class="pending-status"
            part="pending-status"
            id=${host.pendingStatusId}
            role="status"
            aria-live="polite"
          >
            ${host.message('sliderPending')}
          </div>`
        : nothing}

      ${host.scheduleActive
        ? html`<div
            class="schedule-row"
            part="schedule-status"
            id=${host.scheduleStatusId}
            role="status"
            aria-live="polite"
          >
            <span
              >${host.scheduleLabel ? `${host.scheduleLabel}: ` : ''}${host.message(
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
              ${host.message('sliderScheduleCancel')}
            </button>
          </div>`
        : nothing}

      ${host.linkMessage}
          </p>`
        : nothing}

      ${host.keyboardAlternatives || host.showKeymap
        ? (host.feature<
            typeof import('./features/keyboard-alternatives.js')
          >('keyboardAlternatives')?.renderKeyboardAlternatives(host as unknown as WarSlider, {
            accessibleName,
            min,
            max,
            decDisabled,
            incDisabled,
            showBubble,
            keymapEntries,
          }) ?? nothing)
        : nothing}
  `;
}
