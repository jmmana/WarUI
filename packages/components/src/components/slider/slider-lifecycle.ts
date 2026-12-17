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
import {
  syncReducedMotionPreference,
  syncForcedColorsPreference,
  closeMediaQueryListeners,
} from './slider-modes.js';
import {
  handleAutoStartSchedule,
  handleClearScheduleTimers,
} from './slider-schedule.js';
import { syncAttachMediaElement, closeMediaElement } from './slider-media.js';
import {
  syncBindPopoverOutside,
  closePopoverOutside,
} from './slider-popover.js';
import { handleCancelAllInteractions } from './slider-hold.js';
import {
  syncAttachLinkedElement,
  closeLinkedElement,
} from './slider-feedback.js';
import {
  syncRegisterLinkGroup,
  syncUnregisterLinkGroup,
} from './slider-links.js';
import {
  syncInitialLightDomSlots,
  syncShadowStyles,
  syncNonce,
} from './slider-shadow-dom.js';
import { syncReconcileModel } from './slider-change.js';
import {
  createResizeObserver,
  closeResizeObservers,
  createIntersectionObserver,
  closeIntersectionObservers,
  getShadowActiveElement,
} from './slider-observers.js';
import { updateDiagnosticWarning } from './slider-reliability-ops.js';
import { syncPreviewEffectTarget } from './slider-media-controls.js';
import { getCurrentTime } from './slider-clock.js';

/** Handles connectedCallback setup after super.connectedCallback(). */
export function handleConnected(host: SliderHost): void {
  handleConnectedPart1(host);
  syncPreviewEffectTarget(host);
  host.syncFormValue();
  host.syncValidity();
  host.syncHostAttrs();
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

/** Runs part 1 of handleConnected, split out to keep each function short. */
function handleConnectedPart1(host: SliderHost) {
  host.unwatchLocale?.();
  host.unwatchLocale = watchLocale(host, () => {
    host.stamp += 1;
  });
  host.unwatchConfig?.();
  host.unwatchConfig = WarUIConfig.subscribe(() => {
    host.stamp += 1;
    host.requestUpdate();
  });
  if (!host.isHostListenersAttached) {
    host.addEventListener('wheel', host.handleHostWheel, { passive: false });
    host.addEventListener('pointerenter', host.handleHostPointerEnter);
    host.addEventListener('pointerleave', host.handleHostPointerLeave);
    host.addEventListener('focusin', host.handleHostFocusIn);
    host.addEventListener('focusout', host.handleHostFocusOut);
    host.isHostListenersAttached = true;
  }
  if (!host.isVisibilityListenerBound && typeof document !== 'undefined') {
    document.addEventListener(
      'visibilitychange',
      host.handleDocumentVisibilityChange,
    );
    host.isVisibilityListenerBound = true;
  }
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
}

/** Handles disconnectedCallback cleanup, invoking superDisconnected at the right point. */
export function handleDisconnected(
  host: SliderHost,
  superDisconnected: () => void,
): void {
  try {
    const { hadFocus, restoreTarget } = handleDisconnectedPart1(
      host,
      superDisconnected,
    );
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
  } finally {
    host.unwatchLocale?.();
    host.unwatchLocale = undefined;
    host.unwatchConfig?.();
    host.unwatchConfig = undefined;
    host.loadedLocale = undefined;
  }
}

/** Runs part 1 of handleDisconnected, split out to keep each function short. */
function handleDisconnectedPart1(
  host: SliderHost,
  superDisconnected: () => void,
) {
  const hadFocus = host.isFocused || Boolean(getShadowActiveElement(host));
  const restoreTarget = host.previousFocusTarget;
  host.previousFocusTarget = null;
  if (host.isHostListenersAttached) {
    host.removeEventListener('wheel', host.handleHostWheel);
    host.removeEventListener('pointerenter', host.handleHostPointerEnter);
    host.removeEventListener('pointerleave', host.handleHostPointerLeave);
    host.removeEventListener('focusin', host.handleHostFocusIn);
    host.removeEventListener('focusout', host.handleHostFocusOut);
    host.isHostListenersAttached = false;
  }
  if (host.isVisibilityListenerBound && typeof document !== 'undefined') {
    document.removeEventListener(
      'visibilitychange',
      host.handleDocumentVisibilityChange,
    );
    host.isVisibilityListenerBound = false;
  }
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
  return { hadFocus, restoreTarget };
}

/** Executes firstUpdated for the slider. */
export function handleFirstUpdated(host: SliderHost): void {
  createResizeObserver(host);
  host.lastActiveZone = host.activeZone;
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
  if (host.renderMeasureStartMs > 0) {
    const elapsed = Math.max(
      0,
      getCurrentTime(host) - host.renderMeasureStartMs,
    );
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
      updateDiagnosticWarning(
        host,
        `Frame budget exceeded: ${elapsed.toFixed(2)}ms > ${budget}ms`,
      );
    }
  }
  host.perfPendingRequestsInCycle = 0;
  // Recover focus if a focused sub-control (preset, warning confirm, etc.) was removed.
  handleUpdatedPart1(host);

  const currentLocale = host.resolvedLocale;
  const currentDir = host.resolvedDirection;
  handleUpdatedPart2(host, currentLocale, currentDir);
}

/** Runs part 2 of handleUpdated, split out to keep each function short. */
function handleUpdatedPart2(
  host: SliderHost,
  currentLocale: string,
  currentDir: 'ltr' | 'rtl',
) {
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

/** Runs part 1 of handleUpdated, split out to keep each function short. */
function handleUpdatedPart1(host: SliderHost) {
  if (
    host.hasShadowFocusBeforeUpdate &&
    !host.disabled &&
    !host.print &&
    host.isConnected &&
    host.shadowRoot &&
    !getShadowActiveElement(host)
  ) {
    const fallback =
      host.floating && !host.popoverOpen
        ? host.shadowRoot.querySelector<HTMLElement>('.popover-trigger')
        : host.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    if (fallback) {
      queueMicrotask(() => {
        if (host.isConnected && !host.disabled && !host.print) {
          fallback.focus({ preventScroll: true });
        }
      });
    }
  }
  host.hasShadowFocusBeforeUpdate = false;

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
      isDevMode() ||
        (host.constructor as unknown as { development: boolean }).development,
    );
    host.isMissingLabelWarned = true;
  } else if (hasExplicitName) {
    host.isMissingLabelWarned = false;
  }
}
