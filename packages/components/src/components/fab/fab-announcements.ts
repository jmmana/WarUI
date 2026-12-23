import { LiveRegionController } from '../../controllers/live-region.js';
import type { FabHost } from './fab-host.js';
import type { WarFabMessages } from './fab-messages.js';
import type { Snapshot } from './fab-types.js';

/** Executes announceMoved for WarFab. */
export function emitMovedAnnouncement(host: FabHost): void {
  host.announcement = host.messages?.moved ?? host.localize.message('moved');
  clearTimeout(host.announceTimer);
  host.announceTimer = setTimeout(() => (host.announcement = ''), 1000);
}

/** Executes announce for WarFab. */
export function emitAnnouncement(host: FabHost, message: string): void {
  if (host.announceLevel === 'off' || !message) return;
  host.live ??= new LiveRegionController(host);
  host.live.announce(message);
}

/** Executes announceKey for WarFab. */
export function emitKeyAnnouncement(host: FabHost, key: keyof WarFabMessages, values: Record<string, string | number> = {}, level: 'polite' | 'verbose' = 'polite',): void {
  if (level === 'verbose' && host.announceLevel !== 'verbose') return;
  host.announce(host.resolveText(key, values));
}

/** Executes snapshot for WarFab. */
export function createSnapshot(host: FabHost): Snapshot {
  return {
    label: host.shownLabel,
    badge: host.badge ?? '',
    progress: host.progress,
    actions: host.items.map((item) => item.label),
  };
}

/** Executes changesSince for WarFab. */
export function computeChangesSince(host: FabHost, before: Snapshot): string {
  const now = createSnapshot(host);
  const parts: string[] = [];
  if (now.label !== before.label)
    parts.push(host.resolveText('changedLabel', { value: now.label }));
  if (now.badge !== before.badge)
    parts.push(host.resolveText('changedBadge', { value: now.badge || '0' }));
  if (now.progress !== before.progress && typeof now.progress === 'number')
    parts.push(host.resolveText('changedProgress', { value: now.progress }));
  for (const value of now.actions)
    if (!before.actions.includes(value))
      parts.push(host.resolveText('added', { value }));
  for (const value of before.actions)
    if (!now.actions.includes(value))
      parts.push(host.resolveText('removed', { value }));
  return parts.join('. ');
}

/** Computes changeSummary for WarFab. */
export function getChangeSummary(host: FabHost): string {
  return host.summary || host.resolveText('noChange');
}

/** Executes describeChanges for WarFab. */
export function getChangeDescription(host: FabHost): string {
  const summary = host.changeSummary;
  host.announce(summary);
  return summary;
}
