import { GROUP_MS, STATUSES } from './avatar-constants.js';
import type { AvatarHost } from './avatar-host.js';
import { getDisplayText, getInitialsText } from './avatar-initials.js';
import type { Snapshot } from './avatar-types.js';

/** Does changes between. */
export function computeChanges(prev: Snapshot, next: Snapshot): string[] {
  const changes: string[] = [];
  if (prev.name !== next.name)
    changes.push(next.name ? `Name changed to ${next.name}` : 'Name removed');
  if (prev.display !== next.display || prev.initials !== next.initials) {
    if (prev.display !== next.display || next.display === 'initials')
      changes.push(`Now showing ${getDisplayText(next)}`);
  }
  if (prev.status !== next.status) {
    changes.push(
      next.status === undefined
        ? 'Status removed'
        : prev.status === undefined
          ? `Status is now ${STATUSES[next.status].text}`
          : `Status changed from ${STATUSES[prev.status].text} to ${STATUSES[next.status].text}`,
    );
  }
  if (prev.selected !== next.selected)
    changes.push(next.selected ? 'Selected' : 'No longer selected');
  return changes;
}

/** Does summarize. */
export function formatSummary(changes: readonly string[]): string {
  if (!changes.length) return 'No changes.';
  const shown = changes.slice(0, 3).join('. ');
  const rest = changes.length - 3;
  return rest > 0
    ? `${shown}. And ${rest} more change${rest > 1 ? 's' : ''}.`
    : `${shown}.`;
}

/** Computes changeSummary for WarAvatar. */
export function getChangeSummary(host: AvatarHost): string {
  return formatSummary(
    host.described ? computeChanges(host.described, createSnapshot(host)) : [],
  );
}

/** Executes describeChanges for WarAvatar. */
export function getChangeDescription(host: AvatarHost): string {
  const summary = host.changeSummary;
  host.described = createSnapshot(host);
  if (host.announceLevel !== 'off') host.live.announce(summary);
  return summary;
}

/** Executes announce for WarAvatar. */
export function emitAnnouncement(host: AvatarHost, message: string): void {
  if (host.announceLevel === 'off' || !message) return;
  host.live.announce(message);
}

/** Executes snapshot for WarAvatar. */
export function createSnapshot(host: AvatarHost): Snapshot {
  return {
    name: host.baseName,
    display: host.display,
    initials: getInitialsText(host),
    status: host.status,
    selected: host.selected,
  };
}

/** Executes queueAnnouncement for WarAvatar. */
export function updateAnnouncementQueue(host: AvatarHost): void {
  if (host.announceLevel === 'off') return;
  if (host.groupTimer !== undefined) clearTimeout(host.groupTimer);
  host.groupTimer = setTimeout(() => {
    host.groupTimer = undefined;
    const previous = host.announced;
    const current = createSnapshot(host);
    host.announced = current;
    if (!previous) return;
    const changes = computeChanges(previous, current);
    if (!changes.length || host.announceLevel === 'off') return;
    const summary = formatSummary(changes);
    host.live.announce(
      host.announceLevel === 'verbose'
        ? `${summary} ${host.describe()}`
        : summary,
    );
  }, GROUP_MS);
}
