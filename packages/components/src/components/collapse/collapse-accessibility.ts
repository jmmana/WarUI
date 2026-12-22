import type { WarCollapseItemState, WarCollapseAlternative, ChangeSnapshot } from './collapse-types.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';

/** Executes getItemState for WarCollapse. */
export function getItemState(host: CollapseHost): WarCollapseItemState {
  const position = host.itemPosition;
  const size = host.itemCount;
  const valid =
    Number.isInteger(position) &&
    Number.isInteger(size) &&
    position >= 1 &&
    position <= size;
  return {
    name: host.displayName,
    expanded: host.open === true,
    disabled: host.disabled === true,
    position: valid ? position : null,
    size: valid ? size : null,
  };
}

/** Computes keyboardAlternatives for WarCollapse. */
export function keyboardAlternatives(host: CollapseHost): readonly WarCollapseAlternative[] {
  const list: WarCollapseAlternative[] = [
    {
      pointer: 'click',
      key: 'Enter / Space',
      description: host.i18n.message('collapseAltClick'),
    },
  ];
  if (host.trigger === 'hover')
    list.push({
      pointer: 'hover',
      key: 'Enter / Space',
      description: host.i18n.message('collapseAltHover'),
    });
  if (host.closeOnOutside === true)
    list.push({
      pointer: 'outside click',
      key: 'Escape',
      description: host.i18n.message('collapseAltOutside'),
    });
  if (host.headerTooltip === true || copy(host.tooltip))
    list.push({
      pointer: 'tooltip hover',
      key: 'Tab',
      description: host.i18n.message('collapseAltTooltip'),
    });
  return list;
}

/** Computes changeSummary for WarCollapse. */
export function changeSummary(host: CollapseHost): string {
  return host.summary;
}

/** Executes describe for WarCollapse. */
export function describe(host: CollapseHost): string {
  const text = host.contentText;
  const content = text
    ? host.i18n.message('collapseContent', {
        text: text.length > 300 ? `${text.slice(0, 300)}…` : text,
      })
    : host.i18n.message('collapseEmpty');
  return `${host.summaryText}. ${content}`;
}

/** Executes describeChanges for WarCollapse. */
export function describeChanges(host: CollapseHost): string {
  const now = host.snapshot();
  const before = host.baseline ?? now;
  host.baseline = now;
  const parts: string[] = [];
  const t = (key: string, values?: Record<string, string | number>) =>
    host.i18n.message(key, values);
  if (now.name !== before.name)
    parts.push(t('collapseRenamed', { name: now.name }));
  if (now.open !== before.open)
    parts.push(
      t('collapseNowState', {
        state: t(now.open ? 'collapseStateOpen' : 'collapseStateClosed'),
      }),
    );
  if (now.disabled !== before.disabled)
    parts.push(t(now.disabled ? 'collapseDisabled' : 'collapseEnabled'));
  if (now.loading !== before.loading)
    parts.push(
      t(now.loading ? 'collapseLoadingStarted' : 'collapseLoadingFinished'),
    );
  if (now.words !== before.words)
    parts.push(
      t(
        now.words > before.words ? 'collapseMoreWords' : 'collapseFewerWords',
        {
          n: Math.abs(now.words - before.words),
        },
      ),
    );
  host.summary = parts.length
    ? `${now.name}: ${parts.join('; ')}`
    : t('collapseNoChanges');
  host.requestUpdate();
  host.emit('change-summary', { summary: host.summary });
  host.announce(host.summary, 'summary');
  return host.summary;
}

/** Executes announce for WarCollapse. */
export function announce(host: CollapseHost, message: string, key = message): void {
  if (host.announceLevel === 'off' || !message) return;
  host.pending.set(key, message);
  host.clock.clearTimeout(host.flushTimer);
  host.flushTimer = host.clock.setTimeout(host.flush, 120);
}

/** Handles flush callback for WarCollapse. */
export function flush(host: CollapseHost): void {
  host.liveText = [...host.pending.values()].join('. ');
  host.pending.clear();
}

/** Computes triggerName for WarCollapse. */
export function triggerName(host: CollapseHost): string {
  const label = typeof host.label === 'string' ? host.label.trim() : '';
  if (label) return label;
  const own = host.accessibleLabel?.trim();
  if (own) return own;
  const root = host.getRootNode() as Document | ShadowRoot;
  return (
    (host.labelledby ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent?.trim() : ''))
      .filter(Boolean)
      .join(' ') || copy(host.header)
  );
}

/** Computes displayName for WarCollapse. */
export function displayName(host: CollapseHost): string {
  return host.triggerName || host.i18n.message('collapseDetails');
}

/** Computes stateText for WarCollapse. */
export function stateText(host: CollapseHost): string {
  return host.i18n.message(
    host.open === true ? 'collapseStateOpen' : 'collapseStateClosed',
  );
}

/** The place of the panel in its group, such as "2 of 4", or an empty string. */
export function positionText(host: CollapseHost): string {
  const { position, size } = host.getItemState();
  return position === null
    ? ''
    : host.i18n.message('collapsePosition', { position, size: size as number });
}

/** Computes summaryText for WarCollapse. */
export function summaryText(host: CollapseHost): string {
  return [`${host.displayName}, ${host.stateText}`, positionText(host)]
    .filter(Boolean)
    .join(', ');
}

/** Executes snapshot for WarCollapse. */
export function snapshot(host: CollapseHost): ChangeSnapshot {
  const text = host.contentText;
  return {
    name: host.displayName,
    open: host.open === true,
    disabled: host.disabled === true,
    loading: host.loading === true,
    words: text ? text.split(' ').length : 0,
  };
}

/** Executes announceState for WarCollapse. */
export function announceState(host: CollapseHost, open: boolean): void {
  if (host.announceLevel === 'off') return;
  const t = (key: string, values?: Record<string, string | number>) =>
    host.i18n.message(key, values);
  let message = t(open ? 'collapseExpanded' : 'collapseCollapsed', {
    name: host.displayName,
  });
  if (host.announceLevel === 'verbose') {
    const { position, size } = host.getItemState();
    if (position !== null)
      message += `. ${t('collapsePosition', { position, size: size as number })}`;
    if (open) message += `. ${t('collapseCloseHint')}`;
  }
  host.announce(message, 'state');
}
