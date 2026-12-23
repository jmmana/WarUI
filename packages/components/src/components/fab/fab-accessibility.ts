import { clamp } from '../../base/variants.js';
import { parseBadge } from './fab-badge.js';
import type { FabHost } from './fab-host.js';

/** Computes description for WarFab. */
export function getDescription(host: FabHost): string {
  const parts: string[] = [];
  if (host.badgeLabel.trim() && parseBadge(host.badge, host.badgeMax))
    parts.push(host.badgeLabel.trim());
  if (
    !host.indeterminate &&
    typeof host.progress === 'number' &&
    Number.isFinite(host.progress)
  ) {
    const percent = clamp(host.progress, 0, 100) / 100;
    try {
      parts.push(
        new Intl.NumberFormat(host.localize.locale, {
          style: 'percent',
        }).format(percent),
      );
    } catch {
      parts.push(`${Math.round(percent * 100)}%`);
    }
  }
  return parts.join(', ');
}

/** Executes referenced for WarFab. */
export function getReferencedText(host: FabHost, ids: string | undefined): string {
  if (!ids) return '';
  const root = host.getRootNode() as Document | ShadowRoot;
  return ids
    .split(/\s+/)
    .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}

/** Computes accessibleName for WarFab. */
export function getAccessibleName(host: FabHost): string {
  return (
    getReferencedText(host, host.labelledBy) ||
    host.accessibleLabel?.trim() ||
    host.shownLabel
  );
}

/** Executes describe for WarFab. */
export function getFullDescription(host: FabHost): string {
  const parts = [host.accessibleName];
  const badge = parseBadge(host.badge, host.badgeMax);
  if (badge && host.badgeLabel.trim()) parts.push(host.badgeLabel.trim());
  if (host.items.length) {
    const names = host.items.map((item) =>
      item.disabled
        ? `${item.label} (${item.reason || host.resolveText('unavailable')})`
        : item.label,
    );
    parts.push(
      `${host.resolveText('actionCount', { count: host.items.length })}: ${names.join(', ')}`,
    );
  }
  return parts.filter(Boolean).join('. ');
}
