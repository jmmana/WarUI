import { getPositiveLimit } from './text-area-helpers.js';
import {
  DEFAULT_MAX_RECENT_VALUES,
  pushRecentValue,
  parseRecentValuesStorage,
} from './text-area-collaboration-helpers.js';
import type { WarTextAreaRecentClearDetail } from './text-area-feature-event-types.js';
import * as RecentValues from './features/recent-values.js';
import { nothing, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Returns the current per-field list of recent values. */
export function getRecentValues(host: WarTextAreaHost): readonly string[] {
  if (typeof host.recentValues === 'object' && host.recentValues !== null) {
    return [...host.recentValues];
  }
  if (host.recentValues === true) {
    return [...host.storedRecentValues];
  }
  return [];
}

/** Saves a value into the per-field recent values list when enabled and not sensitive. */
export function handleSaveRecentValue(
  host: WarTextAreaHost,
  value = host.value,
): void {
  if (host.recentValues !== true || host.sensitive) return;
  if (host.autocomplete === 'off') return;
  const limit =
    getPositiveLimit(host.maxRecentValues) ?? DEFAULT_MAX_RECENT_VALUES;
  const next = pushRecentValue(host.storedRecentValues, value, limit);
  host.storedRecentValues = next;
  const key = getRecentValuesKey(host);
  if (!key) return;
  try {
    host.ownerDocument.defaultView?.localStorage?.setItem(
      key,
      JSON.stringify(next),
    );
  } catch {
    // Ignore storage failures in private mode.
  }
}

/** Clears per-field recent values from local storage and state. */
export function handleClearRecentValues(host: WarTextAreaHost): void {
  const key = getRecentValuesKey(host);
  host.storedRecentValues = [];
  host.recentValuesOpen = false;
  try {
    if (key) {
      host.ownerDocument.defaultView?.localStorage?.removeItem(key);
    }
  } catch {
    // Ignore storage errors safely.
  }
  host.announce(getMessage(host, 'textAreaRecentValuesCleared'));
  host.emit<WarTextAreaRecentClearDetail>('text-area-recent-clear', {
    key: host.name || host.draftKey || 'default',
  });
}

/** Resolved recent values key for the text area. */
export function getRecentValuesKey(host: WarTextAreaHost): string {
  const fieldId = host.name.trim() || host.draftKey.trim() || 'default';
  return `war-text-area:recent:${fieldId}`;
}

/** Load recent values for the text area. @exception default-path */
export function loadRecentValues(host: WarTextAreaHost): void {
  if (host.recentValues !== true || host.sensitive) {
    host.storedRecentValues = [];
    return;
  }
  const key = getRecentValuesKey(host);
  try {
    const raw =
      host.ownerDocument.defaultView?.localStorage?.getItem(key) ?? null;
    host.storedRecentValues = parseRecentValuesStorage(raw);
  } catch {
    host.storedRecentValues = [];
  }
}

/** Render recent values menu for the text area. */
export function renderRecentValuesMenu(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return (
    host
      .feature<typeof RecentValues>('recent-values')
      ?.renderRecentValuesMenu(host) ?? nothing
  );
}
