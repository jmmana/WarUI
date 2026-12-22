import { GROUP_MS } from './avatar-constants.js';
import type { AvatarHost } from './avatar-host.js';
import { getDisplayText, getInitialsText } from './avatar-initials.js';
import type { Snapshot } from './avatar-types.js';

/** Does changes between. */
export function computeChanges(host: AvatarHost, prev: Snapshot, next: Snapshot): string[] {
  const changes: string[] = [];
  const read = (key: string, values?: Record<string, string>) =>
    host.formatMessage(key, values);
  if (prev.name !== next.name)
    changes.push(
      next.name ? read('avatarNameChanged', { name: next.name }) : read('avatarNameRemoved'),
    );
  if (prev.display !== next.display || prev.initials !== next.initials) {
    if (prev.display !== next.display || next.display === 'initials')
      changes.push(read('avatarNowShowing', { content: getDisplayText(host, next) }));
  }
  if (prev.status !== next.status) {
    const status = (name: string) => read(`avatarStatus_${name}`);
    changes.push(
      next.status === undefined
        ? read('avatarStatusRemoved')
        : prev.status === undefined
          ? read('avatarStatusSet', { status: status(next.status) })
          : read('avatarStatusChanged', { from: status(prev.status), to: status(next.status) }),
    );
  }
  if (prev.selected !== next.selected)
    changes.push(read(next.selected ? 'avatarNowSelected' : 'avatarDeselected'));
  return changes;
}

/** Does summarize. */
export function formatSummary(host: AvatarHost, changes: readonly string[]): string {
  if (!changes.length) return host.formatMessage('avatarNoChanges');
  const shown = `${changes.slice(0, 3).join('. ')}.`;
  const rest = changes.length - 3;
  return rest > 0
    ? `${shown} ${host.formatMessage('avatarMoreChanges', { count: rest })}`
    : shown;
}

/** Computes changeSummary for WarAvatar. */
export function getChangeSummary(host: AvatarHost): string {
  return formatSummary(
    host,
    host.described ? computeChanges(host, host.described, createSnapshot(host)) : [],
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
    const changes = computeChanges(host, previous, current);
    if (!changes.length || host.announceLevel === 'off') return;
    const summary = formatSummary(host, changes);
    host.live.announce(
      host.announceLevel === 'verbose'
        ? `${summary} ${host.describe()}`
        : summary,
    );
  }, GROUP_MS);
}
