import {
  type WarChipErrorDetail,
  type WarChipHealth,
} from './chip-reliability.js';
import { emitChipWarning } from './chip-runtime.js';
import { isChipInvalid } from './chip-state.js';
import { getChipAccessibleName } from './chip-a11y.js';
import { emitChipAnnouncement, formatChipVerbose } from './chip-announce.js';
import type { WarChipHost } from './chip-host.js';

/** Set chip fault. */
export function setChipFault(
  host: WarChipHost,
  source: string,
  error: unknown,
): void {
  host.pendingFault = { source, error };
  queueMicrotask(() => emitChipFault(host));
}

/** Emit chip fault. */
export function emitChipFault(host: WarChipHost): void {
  const fault = host.pendingFault;
  if (!fault) return;
  host.pendingFault = undefined;
  host.faultCount += 1;
  const message =
    fault.error instanceof Error ? fault.error.message : String(fault.error);
  const same =
    host.errorInfo?.source === fault.source &&
    host.errorInfo.message === message;
  host.errorInfo = {
    source: fault.source,
    message,
    count: host.faultCount,
  };
  emitChipWarning(host, `${fault.source} fault: ${message}`);
  emitChipAnnouncement(
    host,
    formatChipVerbose(
      host,
      `Error in ${getChipAccessibleName(host) || 'chip'}: ${message}`,
    ),
  );
  if (!same) {
    host.emit<WarChipErrorDetail>('chip-error', {
      source: fault.source,
      message,
      error: fault.error,
      recoverable: true,
    });
  }
}

/** Clears the contained error state and re-renders; returns true when an error was cleared. */
export function applyChipRetry(host: WarChipHost): boolean {
  const had = host.errorInfo !== undefined;
  host.errorInfo = undefined;
  host.pendingFault = undefined;
  host.faultCount = 0;
  host.requestUpdate();
  return had;
}

/** Current view/data health state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
export function getChipHealth(host: WarChipHost): WarChipHealth {
  if (host.errorInfo) return 'error';
  if (host.loading) return 'loading';
  if (isChipInvalid(host) || host.invalidCount) return 'invalid';
  if (host.partial) return 'partial';
  if (!host.label.trim() && !host.status && !host.textContent?.trim())
    return 'empty';
  return 'ready';
}
