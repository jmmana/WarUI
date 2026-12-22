import { safeString } from './text-area-helpers.js';
import { MAX_EVENT_LOG_ENTRIES } from './text-area-reliability-helpers.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Effective tag prefix for this instance (explicit `tagPrefix`, tag name prefix, or `'war'`). */
export function getResolvedTagPrefix(host: WarTextAreaHost): string {
  if (host.tagPrefix) return host.tagPrefix;
  return host.localName.endsWith('-text-area')
    ? host.localName.slice(0, -'-text-area'.length)
    : 'war';
}

/** Applies an external value update, deferring it until editing ends if */
export function applyExternalUpdate(
  host: WarTextAreaHost,
  nextValue: string,
): boolean {
  const valid = safeString(nextValue);
  if (valid === undefined) return false;
  if (
    host.deferExternalUpdates &&
    !host.controlled &&
    (host.focused || host.isComposing)
  ) {
    host.pendingExternalValue = valid;
    const notice = getMessage(host, 'textAreaExternalUpdateDeferred');
    host.transientNotice = notice;
    host.announce(notice);
    return false;
  }
  host.pendingExternalValue = undefined;
  host.setValue(valid);
  const notice = getMessage(host, 'textAreaExternalUpdateApplied');
  host.transientNotice = notice;
  host.announce(notice);
  return true;
}

/** Flushes any deferred external update immediately. */
export function handleFlushExternalUpdate(host: WarTextAreaHost): boolean {
  if (host.pendingExternalValue === undefined) return false;
  const nextValue = host.pendingExternalValue;
  host.pendingExternalValue = undefined;
  host.setValue(nextValue);
  const notice = getMessage(host, 'textAreaExternalUpdateApplied');
  host.transientNotice = notice;
  host.announce(notice);
  return true;
}

/** Emit for the text area. @exception default-path */
export function emit<T>(
  host: WarTextAreaHost,
  name: string,
  detail: T,
  options: { cancelable?: boolean } = {},
): boolean {
  const event = new CustomEvent<T>(`war-${name}`, {
    detail,
    bubbles: true,
    composed: true,
    cancelable: options.cancelable ?? false,
  });
  if (host.testHooks && !host.isDestroyedState) {
    host.eventLogSeq += 1;
    host.eventLogEntries.push({
      seq: host.eventLogSeq,
      name: `war-${name}`,
      detail,
      timestamp: getNow(host),
    });
    if (host.eventLogEntries.length > MAX_EVENT_LOG_ENTRIES) {
      host.eventLogEntries.shift();
    }
  }
  try {
    host.dispatchEvent(event);
  } catch {
    // Isolate throwing host event listeners like native DOM dispatchEvent.
  }
  return !event.defaultPrevented;
}

/** Now for the text area. @exception default-path */
export function getNow(host: WarTextAreaHost): number {
  if (typeof host.clock === 'function') {
    try {
      const val = host.clock();
      if (typeof val === 'number' && Number.isFinite(val)) return val;
    } catch {
      // Fall back to system clock.
    }
  }
  return Date.now();
}

/** Perf now for the text area. @exception default-path */
export function handlePerfNow(host: WarTextAreaHost): number {
  if (typeof host.clock === 'function') return getNow(host);
  if (
    typeof performance !== 'undefined' &&
    typeof performance.now === 'function'
  ) {
    return performance.now();
  }
  return getNow(host);
}

/** Next local id for the text area. */
export function handleNextLocalId(
  host: WarTextAreaHost,
  prefix: string,
): string {
  host.idCounter += 1;
  return `${prefix}-${getNow(host)}-${host.idCounter}`;
}
