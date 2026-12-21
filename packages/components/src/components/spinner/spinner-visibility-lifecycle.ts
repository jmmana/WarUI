import { closeCover } from './spinner-cover-diagnostics.js';
import { isDevMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import { VARIANTS } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import type { WarSpinnerDiagnostics,WarSpinnerState } from './spinner-reliability.js';
import { auditSpinnerCsp } from './spinner-reliability.js';
import { leaveSyncGroup } from './spinner-shared.js';
import { parseTheme,resolveScheme } from './spinner-theme.js';
import type { WarSpinner } from './war-spinner.js';
import { syncMessageTimer, syncTimer } from './spinner-frames-drawing.js';
import { labelText, stopTimer, stopMessageTimer } from './spinner-messages-render-state.js';
import { range } from './spinner-progress-state.js';
import { syncStallTimer, listenForEscape, syncAnnounce } from './spinner-stall-cancel-focus.js';
import { clearTimers, syncSchedule, syncSlowHint } from './spinner-timers-escalation.js';
import { resolvedMode } from './spinner-visibility-requests.js';

/** Executes watchMotion for WarSpinner. */
export function watchMotion(host: SpinnerHost): void {
  if (host.motionQuery) return;
  const query = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  );
  if (!query) return;
  host.motionQuery = query;
  host.motionReduced = query.matches;
  query.addEventListener?.('change', host.handleMotionChange);
}

/** Executes unwatchMotion for WarSpinner. */
export function unwatchMotion(host: SpinnerHost): void {
  host.motionQuery?.removeEventListener?.('change', host.handleMotionChange);
  host.motionQuery = undefined;
}

/** Executes syncTheme for WarSpinner. */
export function syncTheme(host: SpinnerHost): void {
  const prefersDark =
    host.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
      ?.matches ?? false;
  const { scheme, source } = resolveScheme(
    host,
    parseTheme(host.theme),
    prefersDark,
  );
  if (host.getAttribute('data-resolved-theme') !== scheme)
    host.setAttribute('data-resolved-theme', scheme);
  if (source === 'explicit' || source === 'bridge') {
    if (host.getAttribute('data-war-theme') !== scheme)
      host.setAttribute('data-war-theme', scheme);
    host.themeApplied = true;
  } else if (host.themeApplied) {
    host.removeAttribute('data-war-theme');
    host.themeApplied = false;
  }
}

/** Handles handleVisibilityChange callback for WarSpinner. */
export function handleVisibilityChange(host: SpinnerHost): void {
  const hidden = host.ownerDocument.visibilityState === 'hidden';
  if (hidden === host.pageHidden) return;
  host.pageHidden = hidden;
  host.toggleAttribute('data-page-hidden', hidden);
  syncTimer(host);
  syncMessageTimer(host);
  syncSlowHint(host);
  syncStallTimer(host);
  syncSchedule(host);
  if (hidden) {
    host.announcer.dispose();
  } else {
    syncAnnounce(host);
  }
  host.requestUpdate();
}

/** Executes watchVisibility for WarSpinner. */
export function watchVisibility(host: SpinnerHost): void {
  if (host.visibilityDocument) return;
  host.visibilityDocument = host.ownerDocument;
  host.pageHidden = host.visibilityDocument.visibilityState === 'hidden';
  host.toggleAttribute('data-page-hidden', host.pageHidden);
  host.visibilityDocument.addEventListener(
    'visibilitychange',
    host.handleVisibilityChange,
  );
}

/** Executes unwatchVisibility for WarSpinner. */
export function unwatchVisibility(host: SpinnerHost): void {
  if (!host.visibilityDocument) return;
  host.visibilityDocument.removeEventListener(
    'visibilitychange',
    host.handleVisibilityChange,
  );
  host.visibilityDocument = undefined;
}

/** Executes promotePreUpgradeProperties for WarSpinner. */
export function promotePreUpgradeProperties(host: SpinnerHost): void {
  for (const key of Object.keys((host.constructor as unknown as typeof WarSpinner).properties)) {
    if (Object.prototype.hasOwnProperty.call(host, key)) {
      const value = (host as unknown as Record<string, unknown>)[key];
      delete (host as unknown as Record<string, unknown>)[key];
      (host as unknown as Record<string, unknown>)[key] = value;
    }
  }
}

/** Handles handleLocaleChange callback for WarSpinner. */
export function handleLocaleChange(host: SpinnerHost): void {
  host.localeStamp += 1;
}

/** Executes destroy for WarSpinner. */
export function closeValue(host: SpinnerHost): void {
  host.holds.reset();
  unwatchVisibility(host);
  host.unwatchLocale?.();
  host.unwatchLocale = undefined;
  host.unwatchConfig?.();
  host.unwatchConfig = undefined;
  host.unwatchSpinnerConfig?.();
  host.unwatchSpinnerConfig = undefined;
  host.unwatchTheme?.();
  host.unwatchTheme = undefined;
  unwatchMotion(host);
  host.announcer.dispose();
  listenForEscape(host, false);
  stopTimer(host);
  stopMessageTimer(host);
  leaveSyncGroup(host, host.activeSyncGroup);
  host.activeSyncGroup = undefined;
  host.syncOffsetMs = 0;
  clearTimers(host);
  host.gate.dispose();
  host.childObserver?.disconnect();
  closeCover(host, true);
  host.unregister?.();
  host.unregister = undefined;
  host.registeredName = undefined;
  host.slowHintShown = false;
  host.slowHintStartedAt = undefined;
  host.slowHintRemainingMs = undefined;
  host.stallStartedAt = undefined;
  host.stallRemainingMs = undefined;
  host.stallFired = false;
  if (host.isConnected) host.remove();
}

/** Computes activeTimerCount for WarSpinner. */
export function activeTimerCount(host: SpinnerHost): number {
  return (
    host.timers.size +
    (host.timer !== undefined ? 1 : 0) +
    (host.messageTimer !== undefined ? 1 : 0) +
    (host.gate.pending ? 1 : 0) +
    (host.announcer.startPending ? 1 : 0)
  );
}

/** Executes getState for WarSpinner. */
export function getState(host: SpinnerHost): WarSpinnerState {
  const { min, max } = range(host);
  return {
    spinning: host.spinning,
    presented: host.presented,
    running: host.running && !host.pageHidden,
    paused: host.paused,
    pageHidden: host.pageHidden,
    determinate: host.isProgress,
    mode: resolvedMode(host),
    variant: enumOr(host.variant, VARIANTS, 'primary'),
    kind: host.resolvedKind,
    value: host.resolvedValue,
    min,
    max,
    percent: Math.round(host.fraction * 100),
    label: labelText(host),
    role: host.getAttribute('role'),
    slowHintShown: host.slowHintShown,
    stalled: host.stallFired,
    connected: host.isConnected,
  };
}

/** Executes diagnostics for WarSpinner. */
export function diagnostics(host: SpinnerHost): WarSpinnerDiagnostics {
  const csp = auditSpinnerCsp(host);
  const warnings =
    (host.constructor as unknown as typeof WarSpinner).diagnosticsEnabled || (host.constructor as unknown as typeof WarSpinner).development || isDevMode()
      ? [...host.diagnosticMessages]
      : [];
  return {
    warnings,
    activeTimers: host.activeTimerCount,
    shadowNodes: csp.shadowNodes,
    adoptedStyleSheets: csp.adoptedStyleSheets,
    inlineStyleTags: csp.inlineStyleTags,
    cspCompliant: csp.cspCompliant,
    state: host.getState(),
  };
}
