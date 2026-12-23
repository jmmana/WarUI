import { accessibleName, brief, groupMembers } from './tooltip-accessibility.js';
import type { TooltipSnapshot, WarTooltipItem } from './tooltip-accessibility.js';
import { handlePanel } from './tooltip-delegation.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { getEffectiveType } from './tooltip-positioning-state.js';
import { formatValue } from './tooltip-value-text.js';

/** Executes item for WarTooltip. */
export function getGroupItem(host: TooltipHost): WarTooltipItem {
  const internals = getTooltipInternals(host);
  const members = groupMembers(host, host.group);
  const index = members.indexOf(host);
  return {
    name: accessibleName(internals.listener ?? internals.source),
    value: formatValue(host) || internals.text,
    position: index + 1 || 1,
    size: members.length || 1,
    open: internals.visible,
  };
}

/** Executes focusTarget for WarTooltip. */
export function focusTarget(host: TooltipHost, options?: FocusOptions): void {
  const internals = getTooltipInternals(host);
  const target =
    internals.source ??
    host.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]',
    );
  target?.focus(options);
}

/** Executes describeChanges for WarTooltip. */
export function getChangeDescription(host: TooltipHost): string {
  const internals = getTooltipInternals(host);
  const now = getCurrentSnapshot(host);
  const before = internals.snapshot ?? now;
  const parts: string[] = [];
  if (now.text !== before.text)
    parts.push(
      host.localize.message('tooltipChangedContent', {
        previous: brief(before.text),
        current: brief(now.text),
      }),
    );
  if (now.title !== before.title)
    parts.push(
      host.localize.message('tooltipChangedTitle', {
        current: brief(now.title),
      }),
    );
  if (now.type !== before.type)
    parts.push(
      host.localize.message('tooltipChangedType', { current: now.type }),
    );
  internals.snapshot = now;
  internals.summary = parts.length
    ? parts.join(' ')
    : host.localize.message('tooltipNoChanges');
  clearTimeout(internals.announceTimer);
  internals.announcements = [];
  emitSpeech(host, internals.summary);
  host.requestUpdate();
  return internals.summary;
}

/** Executes currentSnapshot for WarTooltip. */
export function getCurrentSnapshot(host: TooltipHost): TooltipSnapshot {
  const internals = getTooltipInternals(host);
  return {
    text: internals.text,
    title: host.title,
    type: getEffectiveType(host),
  };
}

/** Executes speak for WarTooltip. */
export function emitSpeech(host: TooltipHost, message: string): void {
  const region = host.renderRoot.querySelector('[part=announcer]');
  if (region) region.textContent = message;
}

/** Executes queue for WarTooltip. */
export function applyAnnouncementQueue(host: TooltipHost, kind: 'open' | 'content', message: string): void {
  const internals = getTooltipInternals(host);
  if (!host.announce) return;
  const pending = internals.pending;
  if (message) {
    pending.set(kind, message);
    if (kind === 'content' && pending.has('open'))
      pending.set('open', message);
  } else pending.delete(kind);
  clearTimeout(internals.announceTimer);
  internals.announceTimer = setTimeout(() => {
    emitSpeech(host, [...new Set(pending.values())].join(' '));
    pending.clear();
  }, 150);
}

/** Executes announcement for WarTooltip. */
export function getAnnouncement(host: TooltipHost): string {
  const internals = getTooltipInternals(host);
  return host.announceLevel === 'detailed'
    ? (internals.description?.textContent ?? internals.text)
    : internals.text;
}

/** Executes focusInTip for WarTooltip. */
export function focusInTip(host: TooltipHost): boolean {
  const internals = getTooltipInternals(host);
  const panel = handlePanel(host);
  const active = host.ownerDocument.activeElement;
  if (!panel) return false;
  if (panel.contains(host.shadowRoot?.activeElement ?? null)) return true;
  if (!active || active === internals.source || internals.source?.contains(active))
    return false;
  return Array.from(panel.querySelectorAll('slot')).some((slot) =>
    slot
      .assignedElements({ flatten: true })
      .some((element) => element === active || element.contains(active)),
  );
}
