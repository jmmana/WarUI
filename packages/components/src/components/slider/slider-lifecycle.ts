import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { getActiveZone } from './slider-scale-getters.js';
import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { DEFAULT_SLIDER_RENDER_BUDGET_MS } from './slider-reliability.js';
import type { WarSliderLocaleChangeDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleClearAnnouncementTimers } from './slider-announce.js';
import { emitHydrateEvent } from './slider-ssr.js';
import { syncPortal, closePortal } from './slider-portal.js';
import { syncReducedMotionPreference, syncForcedColorsPreference, closeMediaQueryListeners } from './slider-modes.js';
import { handleAutoStartSchedule, handleClearScheduleTimers } from './slider-schedule.js';
import { syncAttachMediaElement, closeMediaElement } from './slider-media.js';
import { syncBindPopoverOutside, closePopoverOutside } from './slider-popover.js';
import { handleCancelAllInteractions } from './slider-hold.js';
import { syncAttachLinkedElement, closeLinkedElement } from './slider-feedback.js';
import { syncRegisterLinkGroup, syncUnregisterLinkGroup } from './slider-links.js';
import { syncInitialLightDomSlots, syncShadowStyles, syncNonce } from './slider-shadow-dom.js';
import { syncReconcileModel } from './slider-change.js';
import { createResizeObserver, closeResizeObservers, createIntersectionObserver, closeIntersectionObservers, getShadowActiveElement, getActiveRenderRoot } from './slider-observers.js';
import { updateDiagnosticWarning } from './slider-reliability-ops.js';
import { syncPreviewEffectTarget } from './slider-media-controls.js';
import { getCurrentTime } from './slider-clock.js';

/** Handles connectedCallback setup after super.connectedCallback(). */
export function handleConnected(host: SliderHost): void {
  host.unwatchLocale?.();
  host.unwatchLocale = watchLocale(host, () => {
    host.stamp += 1;
  });
  host.unwatchConfig?.();
  host.unwatchConfig = WarUIConfig.subscribe(() => {
    host.stamp += 1;
    host.requestUpdate();
  });
  handleAttachHostListeners(host);
  syncReducedMotionPreference(host);
  syncForcedColorsPreference(host);
  syncInitialLightDomSlots(host);
  host.hydrateFromSsr(false);
  syncReconcileModel(host, false);
  host.confirmedRaw = host.internalRaw;
  host.lastGoodRawValue = host.internalRaw;
  host.lastGoodExternalValue = host.getValue();
  if (!host.isChangeInitialized) {
    host.changeBaselineRaw = host.internalRaw;
    host.isChangeInitialized = true;
  }
  syncRegisterLinkGroup(host);
  host.restorePersistedValue();
  syncAttachLinkedElement(host);
  syncAttachMediaElement(host);
  handleAutoStartSchedule(host);
  syncPreviewEffectTarget(host);
  syncFormValue(host);
  syncValidity(host);
  syncHostAttrs(host);
  host.lastResolvedLocale = host.resolvedLocale;
  host.lastResolvedDirection = host.resolvedDirection;
  createIntersectionObserver(host);
  if (host.hasUpdated) {
    createResizeObserver(host);
  }
  if (host.popoverOpen && host.floating) {
    syncBindPopoverOutside(host);
  }
}

/** Adds the host and document listeners used while connected. */
function handleAttachHostListeners(host: SliderHost) {
  if (!host.isHostListenersAttached) {
    host.addEventListener('wheel', host.handleHostWheel, { passive: false });
    host.addEventListener('pointerenter', host.handleHostPointerEnter);
    host.addEventListener('pointerleave', host.handleHostPointerLeave);
    host.addEventListener('focusin', host.handleHostFocusIn);
    host.addEventListener('focusout', host.handleHostFocusOut);
    host.isHostListenersAttached = true;
  }
  if (!host.isVisibilityListenerBound && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', host.handleDocumentVisibilityChange);
    host.isVisibilityListenerBound = true;
  }
}

/** Handles disconnectedCallback cleanup, invoking superDisconnected at the right point. */
export function handleDisconnected(host: SliderHost, superDisconnected: () => void): void {
  try {
    const hadFocus =
      host.isFocused || Boolean(getShadowActiveElement(host));
    const restoreTarget = host.previousFocusTarget;
    host.previousFocusTarget = null;
    handleDetachHostListeners(host);
    closePopoverOutside(host);
    closePortal(host);
    syncUnregisterLinkGroup(host);
    handleCancelAllInteractions(host);
    host.cancelDebounce();
    host.cancelSubmit();
    host.cancelStreamThrottle();
    handleClearScheduleTimers(host);
    handleClearAnnouncementTimers(host);
    closeMediaQueryListeners(host);
    closeLinkedElement(host);
    closeMediaElement(host);
    closeResizeObservers(host);
    closeIntersectionObservers(host);
    host.dragTrackRect = null;
    host.validationToken += 1;
    host.submitToken += 1;
    host.deviceToken += 1;
    host.isFocused = false;
    host.isFocusVisible = false;
    superDisconnected();
    handleRestorePreviousFocus(host, hadFocus, restoreTarget);
  } finally {
    host.unwatchLocale?.();
    host.unwatchLocale = undefined;
    host.unwatchConfig?.();
    host.unwatchConfig = undefined;
    host.loadedLocale = undefined;
  }
}

/** Removes the host and document listeners added on connect. */
function handleDetachHostListeners(host: SliderHost) {
  if (host.isHostListenersAttached) {
      host.removeEventListener('wheel', host.handleHostWheel);
      host.removeEventListener('pointerenter', host.handleHostPointerEnter);
      host.removeEventListener('pointerleave', host.handleHostPointerLeave);
      host.removeEventListener('focusin', host.handleHostFocusIn);
      host.removeEventListener('focusout', host.handleHostFocusOut);
      host.isHostListenersAttached = false;
    }
    if (host.isVisibilityListenerBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', host.handleDocumentVisibilityChange);
      host.isVisibilityListenerBound = false;
    }
}

/** Returns focus to the element that had it before the slider received it. */
function handleRestorePreviousFocus(host: SliderHost, hadFocus: boolean, restoreTarget: HTMLElement | null) {
  if (
      hadFocus &&
      restoreTarget &&
      restoreTarget.isConnected &&
      restoreTarget !== host &&
      !host.contains(restoreTarget)
    ) {
      try {
        restoreTarget.focus({ preventScroll: true });
      } catch {
        // Ignore unfocusable previous targets.
      }
    }
}

/** Executes firstUpdated for the slider. */
export function handleFirstUpdated(host: SliderHost): void {
  createResizeObserver(host);
  host.lastActiveZone = getActiveZone(host);
  if (
    (host.ssr || host.hasAttribute('data-ssr-value')) &&
    !host.isSsrHydrateNotified
  ) {
    host.isSsrHydrateNotified = true;
    emitHydrateEvent(host, host.isSsrHydrateMatched);
  }
}

/** Handles post-update synchronization after super.updated(). */
export function handleUpdated(host: SliderHost, changed: PropertyValues): void {
  syncPortal(host);
  syncShadowStyles(host);
  syncNonce(host);
  updateRenderMeasurement(host);
  host.perfPendingRequestsInCycle = 0;
  // Recover focus if a focused sub-control (preset, warning confirm, etc.) was removed.
  handleRecoverFocus(host);

  handleMissingLabelWarning(host);

  handleLocaleDirectionChange(host);
}

/** Records the render duration and warns when the frame budget is exceeded. */
function updateRenderMeasurement(host: SliderHost) {
  if (host.renderMeasureStartMs > 0) {
    const elapsed = Math.max(0, getCurrentTime(host) - host.renderMeasureStartMs);
    host.renderMeasureStartMs = 0;
    host.perfRenderCount += 1;
    host.perfLastRenderMs = elapsed;
    host.perfTotalRenderMs += elapsed;
    if (elapsed > host.perfMaxRenderMs) {
      host.perfMaxRenderMs = elapsed;
    }
    const budget =
      Number.isFinite(host.renderBudget) && host.renderBudget > 0
        ? host.renderBudget
        : DEFAULT_SLIDER_RENDER_BUDGET_MS;
    if (host.perf && elapsed > budget) {
      host.perfBudgetExceededCount += 1;
      updateDiagnosticWarning(host, `Frame budget exceeded: ${elapsed.toFixed(2)}ms > ${budget}ms`);
    }
  }
}

/** Restores focus when a focused sub-control was removed by the update. */
function handleRecoverFocus(host: SliderHost) {
  if (
    host.hasShadowFocusBeforeUpdate &&
    !host.disabled &&
    !host.print &&
    host.isConnected &&
    host.shadowRoot &&
    !getShadowActiveElement(host)
  ) {
    const fallback = host.floating && !host.popoverOpen
      ? host.shadowRoot.querySelector<HTMLElement>('.popover-trigger')
      : getActiveRenderRoot(host)?.querySelector<HTMLElement>('.thumb');
    if (fallback) {
      queueMicrotask(() => {
        if (host.isConnected && !host.disabled && !host.print) {
          fallback.focus({ preventScroll: true });
        }
      });
    }
  }
  host.hasShadowFocusBeforeUpdate = false;
}

/** Warns in development when the slider has no accessible name. */
function handleMissingLabelWarning(host: SliderHost) {
  const hasExplicitName = Boolean(
    host.label ||
      host.isSlottedLabel ||
      host.isSlottedHeader ||
      host.ariaLabel ||
      host.ariaLabelledby ||
      host.getAttribute('title'),
  );
  if (!hasExplicitName && !host.isMissingLabelWarned) {
    devWarn(
      'war-slider',
      'Missing accessible label: provide `label`, `aria-label`, `aria-labelledby`, or `title`.',
      isDevMode() || (host.constructor as unknown as { development: boolean }).development,
    );
    host.isMissingLabelWarned = true;
  } else if (hasExplicitName) {
    host.isMissingLabelWarned = false;
  }
}

/** Emits the locale-change event and announcement when the resolved locale or direction changed. */
function handleLocaleDirectionChange(host: SliderHost) {
  const currentLocale = host.resolvedLocale;
  const currentDir = host.resolvedDirection;
  if (
    host.isConnected &&
    host.lastResolvedLocale !== undefined &&
    host.lastResolvedDirection !== undefined &&
    (currentLocale !== host.lastResolvedLocale ||
      currentDir !== host.lastResolvedDirection)
  ) {
    const prevLocale = host.lastResolvedLocale;
    const prevDir = host.lastResolvedDirection;
    host.lastResolvedLocale = currentLocale;
    host.lastResolvedDirection = currentDir;
    host.dispatchEvent(
      new CustomEvent<WarSliderLocaleChangeDetail>('war-slider-locale-change', {
        detail: {
          locale: currentLocale,
          previousLocale: prevLocale,
          direction: currentDir,
          previousDirection: prevDir,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (currentLocale !== prevLocale) {
      host.handleAnnouncementEnqueue(
        'status',
        host.getMessage('sliderLocaleChanged', { locale: currentLocale }),
      );
    }
  } else {
    host.lastResolvedLocale = currentLocale;
    host.lastResolvedDirection = currentDir;
  }
}
