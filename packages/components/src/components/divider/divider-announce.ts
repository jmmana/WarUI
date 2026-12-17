import { enumOr } from '../../base/variants.js';
import { ANNOUNCE_DELAY, MAX_CHANGES, LINE_STYLES, SPACINGS } from './divider-constants.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Executes snapshot for WarDivider. */
export function snapshot(host: DividerHost): Record<string, string> {
  return {
    label: host.label ?? '',
    count: host.count ?? '',
    orientation: host.resolvedOrientation,
    'line style': enumOr(host.lineStyle, LINE_STYLES, 'solid'),
    spacing: enumOr(host.spacing, SPACINGS, 'none'),
    tone: host.tone ?? '',
    thickness: host.thickness ?? '',
    items: String(host.visibleItems.length),
    state: host.collapsible ? (host.expanded ? 'expanded' : 'collapsed') : '',
  };
}

/** Executes diff for WarDivider. */
export function diff(host: DividerHost, before: Record<string, string>, after: Record<string, string>, skip: readonly string[] = [],): string[] {
  const changes: string[] = [];
  for (const [key, value] of Object.entries(after)) {
    const old = before[key] ?? '';
    if (old === value || skip.includes(key)) continue;
    if (old === '') changes.push(`${key} set to "${value}"`);
    else if (value === '') changes.push(`${key} cleared`);
    else changes.push(`${key} changed from "${old}" to "${value}"`);
  }
  return changes;
}

/** Executes summarise for WarDivider. */
export function summarise(host: DividerHost, changes: string[]): string {
  if (changes.length === 0) return host.formatMessage('dividerNoChanges');
  const shown = changes.slice(0, MAX_CHANGES).join('; ');
  const more = changes.length - MAX_CHANGES;
  return `${shown}${more > 0 ? `; ${host.formatMessage('dividerMoreChanges', { count: more })}` : ''}.`;
}

/** Executes announce for WarDivider. */
export function announce(host: DividerHost, message: string): void {
  if (host.resolvedAnnounceLevel === 'off' || message.trim() === '') return;
  if (host.queue[host.queue.length - 1] !== message) host.queue.push(message);
  host.clock.clearTimeout(host.queueTimer);
  host.queueTimer = host.clock.setTimeout(() => {
    host.queueTimer = undefined;
    const text = host.queue.join(' ');
    host.queue = [];
    host.live.announce(text);
  }, ANNOUNCE_DELAY);
}

/** Executes describeChanges for WarDivider. */
export function describeChanges(host: DividerHost): string {
  const now = host.snapshot();
  const summary = host.summarise(host.diff(host.describeBase, now));
  host.describeBase = now;
  host.changeSummary = summary;
  host.announce(summary);
  return summary;
}
