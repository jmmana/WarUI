import { safeString } from './text-area-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import { loadEmojiPreferences } from './text-area-emoji-snippets.js';
import { loadRecentValues } from './text-area-recent-values.js';
import { syncSaveTimeTicker, handleCheckAndRestoreDraft } from './text-area-drafts.js';
import { syncFormValue, syncHostFlags, syncFormFallbackBinding, syncFormValidity } from './text-area-form-integration.js';
import { syncLocaleChange, getLocale, handlePreloadCatalogFor } from './text-area-i18n-messages.js';
import { syncScopedInheritance, applyThemeMutationObserver, syncDynamicStyles } from './text-area-theming.js';
import { applyResizeObservation, applyBatchedLayoutSync, syncScrollCues } from './text-area-layout-observation.js';
import { applyLazyPartsObserver } from './text-area-lazy-features.js';
import { getShadowActiveElement } from './text-area-accessibility.js';
import { handleCleanupResources } from './text-area-lifecycle-control.js';
import { applySelectionToElement, focusTextarea } from './text-area-selection.js';
import { resolveEffectiveBoxConfig, syncAutoGrow, syncGutterHeights } from './text-area-layout-sizing.js';
import { computeValidationState } from './text-area-validation-state.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { watchLocale } from '../../base/locale-watch.js';

/** Records an explicit density attribute and adopts the value of a server-rendered fallback textarea. @exception default-path */
export function prepareConnect(host: WarTextAreaHost): void {
  if (host.hasAttribute('density')) {
    host.isDensityExplicitlySet = true;
  }
  const ssrFallback = host.querySelector('textarea[data-war-ssr-fallback]');
  if (ssrFallback instanceof HTMLTextAreaElement) {
    if (host.value === '' && ssrFallback.value !== '') {
      host.value = ssrFallback.value;
    }
    ssrFallback.remove();
  }
}

/** Seeds the default value and the first history entry once per element. @exception default-path */
export function initializeDefaultValue(host: WarTextAreaHost): void {
  if (host.isInitializedDefault) return;
  host.isInitializedDefault = true;
  const initialDefault = safeString(host.defaultValue) ?? '';
  if (host.value === '' && initialDefault !== '') {
    host.value = initialDefault;
  }
  host.committedValue = host.value;
  host.historyEntries = [
    {
      value: host.value,
      selectionStart: 0,
      selectionEnd: 0,
      timestamp: getNow(host),
      groupKind: 'discrete',
    },
  ];
  host.historyIndex = 0;
}

/** Loads stored preferences and syncs form state, then starts the locale watcher. @exception default-path */
export function loadStoredState(host: WarTextAreaHost): void {
  loadEmojiPreferences(host);
  host.selectedEncoding = host.defaultEncoding;
  host.selectedLineEnding = host.defaultLineEnding;
  loadRecentValues(host);
  syncSaveTimeTicker(host);
  if (!host.isDraftRestoreChecked && (host.draftKey || host.draftStorage)) {
    void handleCheckAndRestoreDraft(host);
  }
  syncFormValue(host);
  syncHostFlags(host);
  syncFormFallbackBinding(host);
  host.disposables.add(
    watchLocale(host, () => {
      syncLocaleChange(host);
      host.requestUpdate();
    }),
  );
}

/** Adds the host-level tooltip, keyboard and pointer listeners. @exception default-path */
export function addHostListeners(host: WarTextAreaHost): void {
  host.ownerDocument.addEventListener(
    'war-text-area-tooltip-open',
    host.handleGlobalTooltipOpen,
  );
  host.addEventListener('keydown', host.handleHostKeyDownCapture, true);
  host.addEventListener(
    'pointerdown',
    host.handleHostPointerDownCapture,
    true,
  );
}

/** Reads and watches the reduced-motion and dark-scheme system preferences. @exception default-path */
export function watchSystemPreferences(host: WarTextAreaHost): void {
  const win = host.ownerDocument.defaultView;
  if (typeof win?.matchMedia !== 'function') return;
  host.motionMediaQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
  host.isSystemReducedMotion = host.motionMediaQuery.matches;
  host.motionMediaQuery.addEventListener?.(
    'change',
    host.handleMotionMediaChange,
  );
  host.colorSchemeMediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
  host.isSystemDarkScheme = host.colorSchemeMediaQuery.matches;
  host.colorSchemeMediaQuery.addEventListener?.(
    'change',
    host.handleColorSchemeMediaChange,
  );
}

/** Starts theme, resize and lazy-part observers and re-syncs layout once fonts are ready. @exception default-path */
export function startObservers(host: WarTextAreaHost): void {
  syncScopedInheritance(host);
  applyThemeMutationObserver(host);
  syncDynamicStyles(host);

  applyResizeObservation(host);
  applyLazyPartsObserver(host);

  const fonts = host.ownerDocument.fonts as FontFaceSet | undefined;
  if (fonts) {
    void fonts.ready.then(() => {
      if (!host.isConnected) return;
      applyBatchedLayoutSync(host, ['autogrow', 'scroll', 'gutter']);
    });
  }
}

/** Finishes connecting: defaults, stored state, listeners, preferences and observers. @exception default-path */
export function handleConnected(host: WarTextAreaHost): void {
  host.isDestroyedState = false;
  host.lastNotifiedLocale = getLocale(host);
  handlePreloadCatalogFor(host, host.lastNotifiedLocale);
  initializeDefaultValue(host);
  loadStoredState(host);
  addHostListeners(host);
  watchSystemPreferences(host);
  startObservers(host);
}

/** Captures the focus state, releases resources and returns the element to refocus. @exception default-path */
export function prepareDisconnect(host: WarTextAreaHost): HTMLElement | null {
  const activeShadowEl = getShadowActiveElement(host);
  host.hasHadFocusOnDisconnect =
    host.focused ||
    Boolean(activeShadowEl) ||
    host.ownerDocument.activeElement === host;
  const restoreTarget = host.previouslyFocusedElement;
  handleCleanupResources(host);
  return restoreTarget;
}

/** Returns focus to the element focused before the host was removed, when it is still attached. @exception default-path */
export function restoreFocusAfterDisconnect(
  host: WarTextAreaHost,
  restoreTarget: HTMLElement | null,
): void {
  if (!host.hasHadFocusOnDisconnect || !restoreTarget) return;
  queueMicrotask(() => {
    if (!host.isConnected && restoreTarget.isConnected) {
      restoreTarget.focus();
    }
  });
}

/** Applies the pending selection, layout, validity and focus request after the first render. @exception default-path */
export function handleFirstUpdated(host: WarTextAreaHost): void {
  const textarea = host.textareaElement;
  if (textarea) {
    textarea.value = host.value;
    if (host.selectionStart !== undefined || host.selectionEnd !== undefined) {
      applySelectionToElement(
        host,
        host.selectionStart ?? 0,
        host.selectionEnd ?? host.selectionStart ?? 0,
      );
    }
  }
  if (resolveEffectiveBoxConfig(host).autoGrow) syncAutoGrow(host);
  syncScrollCues(host);
  syncGutterHeights(host);
  syncFormValidity(host, computeValidationState(host));
  if (host.pendingFocus && !host.disabled) {
    const opts = host.pendingFocus;
    host.pendingFocus = undefined;
    focusTextarea(host, opts, true);
  } else if (host.autofocus && !host.disabled) {
    focusTextarea(host, undefined, false);
  }
}
