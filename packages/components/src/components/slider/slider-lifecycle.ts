import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { DEFAULT_SLIDER_RENDER_BUDGET_MS } from './slider-reliability.js';
import type { WarSliderLocaleChangeDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';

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
  if (!host.hostListenersAttached) {
    host.addEventListener('wheel', host.onHostWheel, { passive: false });
    host.addEventListener('pointerenter', host.onHostPointerEnter);
    host.addEventListener('pointerleave', host.onHostPointerLeave);
    host.addEventListener('focusin', host.onHostFocusIn);
    host.addEventListener('focusout', host.onHostFocusOut);
    host.hostListenersAttached = true;
  }
  if (!host.visibilityListenerBound && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', host.onDocumentVisibilityChange);
    host.visibilityListenerBound = true;
  }
  host.syncReducedMotionPreference();
  host.syncForcedColorsPreference();
  host.syncInitialLightDomSlots();
  host.hydrateFromSsr(false);
  host.reconcileModel(false);
  host.confirmedRaw = host.internalRaw;
  host.lastGoodRawValue = host.internalRaw;
  host.lastGoodExternalValue = host.getValue();
  if (!host.changeInitialized) {
    host.changeBaselineRaw = host.internalRaw;
    host.changeInitialized = true;
  }
  host.registerLinkGroup();
  host.restorePersistedValue();
  host.attachLinkedElement();
  host.attachMediaElement();
  host.maybeAutoStartSchedule();
  host.syncPreviewEffectTarget();
  host.syncFormValue();
  host.syncValidity();
  host.syncHostAttrs();
  host.lastResolvedLocale = host.resolvedLocale;
  host.lastResolvedDirection = host.resolvedDirection;
  host.setupIntersectionObserver();
  if (host.hasUpdated) {
    host.setupResizeObserver();
  }
  if (host.popoverOpen && host.floating) {
    host.bindPopoverOutside();
  }
}

/** Handles disconnectedCallback cleanup, invoking superDisconnected at the right point. */
export function handleDisconnected(host: SliderHost, superDisconnected: () => void): void {
  try {
    const hadFocus =
      host.focused || Boolean(host.getShadowActiveElement());
    const restoreTarget = host.previousFocusTarget;
    host.previousFocusTarget = null;
    if (host.hostListenersAttached) {
      host.removeEventListener('wheel', host.onHostWheel);
      host.removeEventListener('pointerenter', host.onHostPointerEnter);
      host.removeEventListener('pointerleave', host.onHostPointerLeave);
      host.removeEventListener('focusin', host.onHostFocusIn);
      host.removeEventListener('focusout', host.onHostFocusOut);
      host.hostListenersAttached = false;
    }
    if (host.visibilityListenerBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', host.onDocumentVisibilityChange);
      host.visibilityListenerBound = false;
    }
    host.unbindPopoverOutside();
    host.cleanupPortal();
    host.unregisterLinkGroup();
    host.cancelAllInteractions();
    host.cancelDebounce();
    host.cancelSubmit();
    host.cancelStreamThrottle();
    host.clearScheduleTimers();
    host.clearAnnouncementTimers();
    host.teardownMediaQueryListeners();
    host.detachLinkedElement();
    host.detachMediaElement();
    host.teardownResizeObservers();
    host.teardownIntersectionObservers();
    host.dragTrackRect = null;
    host.validationToken += 1;
    host.submitToken += 1;
    host.deviceToken += 1;
    host.focused = false;
    host.focusVisible = false;
    superDisconnected();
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

/** Executes firstUpdated for the slider. */
export function handleFirstUpdated(host: SliderHost): void {
  host.setupResizeObserver();
  host.lastActiveZone = host.activeZone;
  if (
    (host.ssr || host.hasAttribute('data-ssr-value')) &&
    !host.ssrHydrateNotified
  ) {
    host.ssrHydrateNotified = true;
    host.emitHydrateEvent(host.ssrHydrateMatched);
  }
}

/** Handles post-update synchronization after super.updated(). */
export function handleUpdated(host: SliderHost, changed: PropertyValues): void {
  host.syncPortal();
  host.syncShadowStyles();
  host.syncNonce();
  if (host.renderMeasureStartMs > 0) {
    const elapsed = Math.max(0, host.now() - host.renderMeasureStartMs);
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
      host.recordDiagnosticWarning(
        `Frame budget exceeded: ${elapsed.toFixed(2)}ms > ${budget}ms`,
      );
    }
  }
  host.perfPendingRequestsInCycle = 0;
  // Recover focus if a focused sub-control (preset, warning confirm, etc.) was removed.
  if (
    host.hadShadowFocusBeforeUpdate &&
    !host.disabled &&
    !host.print &&
    host.isConnected &&
    host.shadowRoot &&
    !host.getShadowActiveElement()
  ) {
    const fallback = host.floating && !host.popoverOpen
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
  host.hadShadowFocusBeforeUpdate = false;

  const hasExplicitName = Boolean(
    host.label ||
      host.slottedLabel ||
      host.slottedHeader ||
      host.ariaLabel ||
      host.ariaLabelledby ||
      host.getAttribute('title'),
  );
  if (!hasExplicitName && !host.missingLabelWarned) {
    devWarn(
      'war-slider',
      'Missing accessible label: provide `label`, `aria-label`, `aria-labelledby`, or `title`.',
      isDevMode() || (host.constructor as unknown as { development: boolean }).development,
    );
    host.missingLabelWarned = true;
  } else if (hasExplicitName) {
    host.missingLabelWarned = false;
  }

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
      host.enqueueAnnouncement(
        'status',
        host.message('sliderLocaleChanged', { locale: currentLocale }),
      );
    }
  } else {
    host.lastResolvedLocale = currentLocale;
    host.lastResolvedDirection = currentDir;
  }
}
