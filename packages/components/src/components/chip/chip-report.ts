import {
  type WarChipDiagnostics,
  type WarChipSnapshot,
} from './chip-reliability.js';
import { MAX_LISTED_CHANGES } from './chip-constants.js';
import { getChipDirection } from './chip-locale.js';
import { isChipDiagnosticsOn, getChipPerf } from './chip-runtime.js';
import { getChipHealth } from './chip-faults.js';
import { getChipFeatureList } from './chip-features.js';
import { isChipDisabled, isChipInvalid } from './chip-state.js';
import { getChipAccessibleName } from './chip-a11y.js';
import { emitChipAnnouncement } from './chip-announce.js';
import type { WarChipHost } from './chip-host.js';

/** Is chip count summarised. */
export function isChipCountSummarised(host: WarChipHost): boolean {
  return (
    host.count !== undefined &&
    host.maxPoints > 0 &&
    host.count > host.maxPoints
  );
}

/** Complete plain-object snapshot of the chip's public state for tests and diagnostics. */
export function getChipState(host: WarChipHost): WarChipSnapshot {
  return {
    health: getChipHealth(host),
    label: host.label,
    value: host.resolvedValue,
    variant: host.variant,
    size: host.size,
    status: host.status,
    count: host.count,
    selected: host.selected,
    disabled: isChipDisabled(host),
    readonly: host.isReadonly,
    invalid: isChipInvalid(host) || host.invalidCount,
    loading: host.loading,
    partial: host.partial,
    paused: host.paused,
    pinned: host.pinned,
    menuOpen: host.menuOpen,
    tooltipOpen: host.tooltipOpen,
    summarised: isChipCountSummarised(host),
    compact: host.compact,
    partsReady: host.partsReady,
    connected: host.isConnected,
    locale: host.effectiveLocale,
    direction: getChipDirection(host),
    error: host.errorInfo,
    features: getChipFeatureList(host),
    perf: getChipPerf(host),
  };
}

/**
 * Local-only diagnostics snapshot (timings, events, warnings and state).
 * Never sends data anywhere; warnings are collected only when diagnostics are enabled.
 */
export function getChipDiagnostics(
  host: WarChipHost,
  options: { emit?: boolean } = {},
): WarChipDiagnostics {
  const report: WarChipDiagnostics = {
    perf: getChipPerf(host),
    events: host.log.entries,
    warnings: isChipDiagnosticsOn() ? host.warnings.entries : [],
    state: getChipState(host),
    localOnly: true,
    enabled: isChipDiagnosticsOn(),
  };
  if (options.emit && isChipDiagnosticsOn())
    host.emit('chip-diagnostics', report);
  return report;
}

/** Get chip snapshot. */
export function getChipSnapshot(
  host: WarChipHost,
): Record<string, string | number | boolean | undefined> {
  return {
    label: host.label,
    selected: host.selected,
    count: host.count,
    status: host.status,
    invalid: isChipInvalid(host),
    disabled: isChipDisabled(host),
    readonly: host.isReadonly,
  };
}

/**
 * Words for what changed since the last call (or since the chip first
 * rendered), for users who cannot see the change. Also stored in
 * `changeSummary` and announced politely unless `announce-level` is `off`
 * or `options.announce` is false.
 */
export function formatChipChanges(
  host: WarChipHost,
  options: { announce?: boolean } = {},
): string {
  const now = getChipSnapshot(host);
  const before = host.baseline ?? now;
  const changes: string[] = [];
  if (before.label !== now.label)
    changes.push(
      `label changed from "${String(before.label)}" to "${String(now.label)}"`,
    );
  if (before.selected !== now.selected)
    changes.push(now.selected ? 'now selected' : 'no longer selected');
  if (before.count !== now.count) {
    if (typeof before.count === 'number' && typeof now.count === 'number') {
      const delta = now.count - before.count;
      changes.push(
        `count ${delta > 0 ? 'rose' : 'fell'} by ${Math.abs(delta)}, from ${before.count} to ${now.count}`,
      );
    } else {
      changes.push(
        now.count === undefined ? 'count removed' : `count is now ${now.count}`,
      );
    }
  }
  if (before.status !== now.status)
    changes.push(`status changed to ${String(now.status ?? 'none')}`);
  if (before.invalid !== now.invalid)
    changes.push(now.invalid ? 'now invalid' : 'no longer invalid');
  if (before.disabled !== now.disabled)
    changes.push(now.disabled ? 'now disabled' : 'enabled again');
  if (before.readonly !== now.readonly)
    changes.push(now.readonly ? 'now read-only' : 'editable again');
  const listed = changes.slice(0, MAX_LISTED_CHANGES);
  const more = changes.length - listed.length;
  const summary = changes.length
    ? `${getChipAccessibleName(host) || 'Chip'}: ${listed.join('; ')}${more > 0 ? `; and ${more} more` : ''}.`
    : 'No changes.';
  host.baseline = now;
  host.changeSummary = summary;
  if (options.announce !== false) emitChipAnnouncement(host, summary);
  return summary;
}
