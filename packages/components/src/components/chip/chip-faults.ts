import {
  type WarChipErrorDetail,
  type WarChipHealth,
} from './chip-reliability.js';
import { emitChipWarning } from './chip-runtime.js';
import { isChipInvalid } from './chip-state.js';
import { getChipAccessibleName } from './chip-a11y.js';
import { emitChipAnnouncement, formatChipVerbose } from './chip-announce.js';
import type { WarChipHost } from './chip-host.js';

/** Sources that the render itself calls, so a new error state would call them again. */
const RENDER_SOURCES = new Set(['formatter', 'labelFormatter']);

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
  const sameSource = host.errorInfo?.source === fault.source;
  const same = sameSource && host.errorInfo?.message === message;
  // A callback that throws on every render must not ask for another render.
  const rendering = sameSource && RENDER_SOURCES.has(fault.source);
  const info = { source: fault.source, message, count: host.faultCount };
  if (rendering) Object.assign(host.errorInfo!, info);
  else host.errorInfo = info;
  emitChipWarning(host, `${fault.source} fault: ${message}`);
  if (!(rendering && same)) {
    const name = getChipAccessibleName(host) || 'chip';
    emitChipAnnouncement(
      host,
      formatChipVerbose(host, `Error in ${name}: ${message}`),
    );
  }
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
