import { DEFAULT_BADGE_MAX } from './fab-constants.js';
import type { FabHost } from './fab-host.js';
import { normalizeFabDigits } from './fab-platform.js';
import { formatNumber } from './fab-i18n.js';

/** Parses the `badge` attribute: `dot`, or a positive integer shown as a count (`99+` above `max`). */
export function parseBadge(
  value: unknown,
  max: number = DEFAULT_BADGE_MAX,
): { kind: 'dot' } | { kind: 'count'; text: string } | undefined {
  if (typeof value !== 'string') return undefined;
  const text = normalizeFabDigits(value.trim());
  if (text === 'dot') return { kind: 'dot' };
  if (!/^\d{1,9}$/.test(text)) return undefined;
  const count = Number(text);
  if (count <= 0) return undefined;
  return { kind: 'count', text: count > max ? `${max}+` : String(count) };
}

/** Executes badgeText for WarFab. */
export function formatBadgeText(host: FabHost, count: string): string {
  const raw = Number(normalizeFabDigits((host.badge ?? '').trim()));
  if (host.currency)
    return formatNumber(host, raw, {
      style: 'currency',
      currency: host.currency,
    });
  if (host.unit)
    return formatNumber(host, raw, { style: 'unit', unit: host.unit });
  const plus = count.endsWith('+');
  return `${formatNumber(host, Number(count.replace('+', '')))}${plus ? '+' : ''}`;
}
