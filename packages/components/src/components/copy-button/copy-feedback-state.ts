import type { CopyButtonHost } from './copy-button-host.js';
import type { WarCopyResetOptions, WarCopyState } from './copy-button-types.js';
import {
  type WarCopyDensity,
  inheritedCopyDensity,
  parseBrandInput,
  createCopyButtonTheme,
  paletteThemeTokens,
  fontScale as buildFontScaleTokens,
  tokensToCss,
  applyNonceSheet,
  COPY_STATES,
} from './copy-theming.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { DEFAULT_SUCCESS_DURATION } from './copy-button-base-appearance-properties.js';
import {
  type NormalizedCopyItem,
  type WarCopyItem,
  normalizeCopyItems,
} from './copy-security.js';
import { getActiveClock } from './copy-diagnostics-control.js';
import { emitRecordedEvent } from './copy-feature-diagnostics.js';
import { isEmpty } from './copy-accessibility-announce.js';
import { emitInteraction, applyClearTimerCancel } from './copy-shortcut-clear.js';
import { handleConfirmDismiss } from './copy-confirm-dialog.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Resets the button to its idle state. */
export function applyReset(
  host: CopyButtonHost,
  options: WarCopyResetOptions = {},
): void {
  handleConfirmDismiss(host, false);
  applyFeedbackClear(host);
  if (options.cancelClear !== false) applyClearTimerCancel(host);
  if (options.count) host.count = 0;
  if (options.clearPersisted) host.clearPersisted();
  if (Object.keys(host.itemStates).length > 0) {
    for (const timer of host.itemTimers.values()) clearTimeout(timer);
    host.itemTimers.clear();
    host.itemStates = {};
  }
  if (host.state !== 'idle') setFeedbackState(host, 'idle');
  if (host.disableWhenEmpty) isEmpty(host);
  emitInteraction(host, {
    action: 'reset',
    trigger: 'api',
  });
}
/** Ends the feedback when its time is over. */
export function handleFeedbackExpire(host: CopyButtonHost): void {
  applyFeedbackClear(host);
  if (host.state !== 'idle') setFeedbackState(host, 'idle');
  if (host.disableWhenEmpty) isEmpty(host);
}
/** Clears the visible copy feedback. */
export function applyFeedbackClear(host: CopyButtonHost): void {
  getActiveClock(host).clearTimeout(host.feedbackTimer!);
  host.feedbackTimer = undefined;
  host.removeToast?.();
  host.removeToast = undefined;
  host.error = undefined;
  host.tip = '';
  host.previewShown = '';
  host.manualText = '';
}
/** Computes state for WarCopyButton. */
export function getState(host: CopyButtonHost): WarCopyState {
  return host.current;
}
/** Executes syncThemeAndDensity for WarCopyButton. */
export function syncThemeAndDensity(host: CopyButtonHost): void {
  if (host.theme && host.theme !== 'auto') {
    host.setAttribute('data-war-theme', host.theme);
    host.themeApplied = true;
  } else if (host.themeApplied) {
    host.removeAttribute('data-war-theme');
    host.themeApplied = false;
  }
  const resolved = host.resolvedTheme;
  const states = getCustomStates(host.internals);
  try {
    for (const name of ['theme-light', 'theme-dark', 'theme-high-contrast'])
      states?.delete(name);
    states?.add(`theme-${resolved}`);
  } catch {
    // CustomStateSet unavailable
  }
  const density: WarCopyDensity | undefined =
    host.density ?? inheritedCopyDensity(host) ?? WarUIConfig.get().density;
  if (density) host.setAttribute('data-density', density);
  else host.removeAttribute('data-density');
}
/** Executes syncCustomSheet for WarCopyButton. */
export function syncCustomSheet(host: CopyButtonHost): void {
  const collected: Record<string, string> = {};
  const brandInput = parseBrandInput(host.brand);
  if (brandInput) {
    try {
      Object.assign(collected, createCopyButtonTheme(brandInput).tokens);
    } catch {
      // invalid brand input ignored safely
    }
  }
  const activePalette = host.customPalette ?? host.palette;
  if (activePalette) {
    try {
      Object.assign(collected, paletteThemeTokens(activePalette));
    } catch {
      // unknown palette ignored safely
    }
  }
  if (
    host.fontScale !== undefined &&
    Number.isFinite(host.fontScale) &&
    host.fontScale > 0
  ) {
    Object.assign(collected, buildFontScaleTokens(host.fontScale));
  }
  if (host.tokens) {
    Object.assign(collected, host.tokens);
  }
  const cssText = tokensToCss(':host', collected);
  host.clearInstanceSheet = applyNonceSheet(
    host.shadowRoot ?? host.ownerDocument,
    'war-copy-button-instance',
    cssText,
    host.nonce || undefined,
  );
}
/** Executes syncStates for WarCopyButton. */
export function syncStates(host: CopyButtonHost): void {
  const modifiers: string[] = [];
  if (host.hovered) modifiers.push('hovered');
  if (host.focused) modifiers.push('focused');
  if (host.selected) modifiers.push('selected');
  if (host.disabled || host.softDisabled) modifiers.push('disabled');
  if (host.loading || host.working) modifiers.push('loading');
  if (host.isEmpty) modifiers.push('empty');

  const states = getCustomStates(host.internals);
  try {
    for (const name of COPY_STATES) {
      if (name === 'idle') continue;
      states?.delete(name);
    }
    if (host.current !== 'idle') states?.add(host.current);
    for (const mod of modifiers) states?.add(mod);
  } catch {
    // CustomStateSet is not available everywhere; `data-state` is the fallback
  }

  const combined = [host.current, ...modifiers].join(' ');
  host.setAttribute('data-state', combined);
  const baseEl = host.renderRoot?.querySelector<HTMLElement>('[part=base]');
  if (baseEl) baseEl.setAttribute('data-state', combined);
}
/** Sets the feedback state of the button. */
export function setFeedbackState(host: CopyButtonHost, state: WarCopyState): void {
  if (state === host.current) return;
  host.current = state;
  syncStates(host);
  host.requestUpdate();
  emitRecordedEvent(host, 'copy-state-change', { state });
}
/** Executes setState for WarCopyButton. */
export function setState(
  host: CopyButtonHost,
  state: WarCopyState,
  lifetime: boolean,
): void {
  setFeedbackState(host, state);
  host.drawn += 1; // restarts the animation on rapid repeats
  const duration = Number.isFinite(host.successDuration)
    ? Math.max(0, host.successDuration)
    : DEFAULT_SUCCESS_DURATION;
  getActiveClock(host).clearTimeout(host.feedbackTimer!);
  host.feedbackTimer = undefined;
  if (lifetime && duration > 0 && !host.paused)
    host.feedbackTimer = getActiveClock(host).setTimeout(
      () => handleFeedbackExpire(host),
      duration,
    );
}
/** Executes setItemState for WarCopyButton. */
export function setItemState(
  host: CopyButtonHost,
  key: string,
  state: WarCopyState,
): void {
  const prevTimer = host.itemTimers.get(key);
  if (prevTimer) clearTimeout(prevTimer);
  host.itemStates = { ...host.itemStates, [key]: state };
  const duration = Number.isFinite(host.successDuration)
    ? Math.max(0, host.successDuration)
    : DEFAULT_SUCCESS_DURATION;
  if (state !== 'idle' && duration > 0) {
    const timer = setTimeout(() => {
      host.itemTimers.delete(key);
      const next = { ...host.itemStates };
      delete next[key];
      host.itemStates = next;
    }, duration);
    host.itemTimers.set(key, timer);
  }
}
/** Executes resolveItemOverride for WarCopyButton. */
export function resolveItemOverride(
  host: CopyButtonHost,
  target?: string | number | NormalizedCopyItem,
): { item: WarCopyItem; key: string; index: number } | undefined {
  if (!host.items) return undefined;
  if (target && typeof target === 'object') {
    return { item: target.item, key: target.key, index: target.index };
  }
  const normalized = normalizeCopyItems(host.items);
  if (typeof target === 'number') {
    const found = normalized[target];
    return found
      ? { item: found.item, key: found.key, index: found.index }
      : undefined;
  }
  if (typeof target === 'string') {
    const found = normalized.find(
      (entry) => entry.item.id === target || entry.key === target,
    );
    return found
      ? { item: found.item, key: found.key, index: found.index }
      : undefined;
  }
  const first = normalized.find((entry) => !entry.item.disabled);
  return first
    ? { item: first.item, key: first.key, index: first.index }
    : undefined;
}
