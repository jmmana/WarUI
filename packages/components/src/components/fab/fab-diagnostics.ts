import { parseBadge } from './fab-badge.js';
import type { FabHost } from './fab-host.js';
import type { WarFabDiagnostics, WarFabState } from './fab-types.js';

/** Computes eventLog for WarFab. */
export function getEventLog(host: FabHost): readonly { type: string; detail: unknown }[] {
  return host.events;
}

/** Executes diagnostics for WarFab. */
export function getDiagnostics(host: FabHost): WarFabDiagnostics {
  const warnings: string[] = [];
  if (!host.accessibleName) warnings.push('missing accessible name');
  if (host.badge !== undefined && !parseBadge(host.badge))
    warnings.push('invalid badge');
  if (host.progress !== undefined && !Number.isFinite(host.progress))
    warnings.push('invalid progress');
  if (host.timestamp && !host.formattedTimestamp)
    warnings.push('invalid timestamp');
  if (host.work.failed) warnings.push(`last action ${host.work.failed}`);
  return {
    renders: host.renders,
    lastRenderMs: host.renderMs,
    warnings,
  };
}

/** Executes getState for WarFab. */
export function getState(host: FabHost): WarFabState {
  return {
    label: host.shownLabel,
    open: host.isOpen,
    disabled: host.disabled || host.softDisabled,
    busy: host.loading || host.work.pending,
    error: host.work.failed !== undefined,
    permission: host.work.permission,
    context: host.currentContext ? host.context! : '',
    actions: host.items.map((item) => item.id),
  };
}
