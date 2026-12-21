import { NUMERIC, BADGE_KEYMAP, STATUSES, MAX_LISTED_CHANGES, ANNOUNCE_DELAY_MS } from './badge-constants.js';
import type { ChangeSnapshot, WarBadgeStatus } from './badge-types.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import 'lit/directives/repeat.js';
import { getBadgeHost } from './badge-host.js';
import { BadgeBaseActions } from './badge-base-actions.js';

/** Accessible name, description and keyboard handling of the badge. */
export abstract class BadgeBaseAccessibility extends BadgeBaseActions {
  /** True when the badge has a tooltip, so it is reachable by keyboard. */
  private get focusable(): boolean {
    const host = getBadgeHost(this);
    return host.tooltip !== '';
  }
  /** True when the badge itself is the tab stop (no inner link, button or close button). */
  private get selfFocusable(): boolean {
    const host = getBadgeHost(this);
    return this.focusable && !host.isControl && !host.dismissible;
  }
  /** The computed accessible name: the label, else the visible text. */
  get accessibleName(): string {
    const host = getBadgeHost(this);
    return host.labelText || host.visibleText;
  }
  /** Text form of the badge's details: kind, status and anchor. */
  private getDetails(): string[] {
    const host = getBadgeHost(this);
    const visible = host.visibleText;
    const parts: string[] = [];
    if (!visible && !host.icon && !host.isSlottedIcon)
      parts.push(host.i18n.message('badgeDot'));
    else if (NUMERIC.test(visible))
      parts.push(host.i18n.message('badgeCount', { value: visible }));
    const status = host.statusName;
    if (
      status &&
      host.getStatusText(status).toLowerCase() !== visible.toLowerCase()
    )
      parts.push(host.i18n.message('badgeStatusIs', { status: host.getStatusText(status) }));
    if (host.ribbon)
      parts.push(
        host.i18n.message('badgeRibbonAt', { corner: host.getCornerText(host.ribbon) }),
      );
    else if (host.fixed)
      parts.push(
        host.i18n.message('badgeFixedTo', { corner: host.getCornerText(host.fixed) }),
      );
    else if (host.placed && host.placement)
      parts.push(
        host.i18n.message('badgeAnchoredTo', { corner: host.getCornerText(host.placement) }),
      );
    return parts;
  }
  /** The full state of the badge as one sentence: name, count or dot, status and anchor. */
  describe(): string {
    return [this.accessibleName, ...this.getDetails()].filter(Boolean).join('; ');
  }
  /** Focus lands on the badge itself when it is focusable. */
  override focus(options?: FocusOptions): void {
    const base = this.renderRoot?.querySelector<HTMLElement>('[part=base]');
    if (this.selfFocusable && base) base.focus(options);
    else super.focus(options);
  }
  /** Keys the badge responds to, for help screens. */
  get keymap(): readonly (typeof BADGE_KEYMAP)[number][] {
    return BADGE_KEYMAP;
  }
  /** Pointer actions and their keyboard alternatives. */
  get keyboardAlternatives(): readonly {
    pointer: string;
    keys: readonly string[];
    label: string;
  }[] {
    const host = getBadgeHost(this);
    return [
      {
        pointer: 'hover',
        keys: ['Tab', 'Enter', 'Space'],
        label: host.i18n.message('badgeAltHover'),
      },
      {
        pointer: 'leave',
        keys: ['Escape'],
        label: host.i18n.message('badgeAltLeave'),
      },
    ];
  }
  private getSnapshot(): ChangeSnapshot {
    const host = getBadgeHost(this);
    return {
      text: host.visibleText,
      status: host.statusName ?? '',
      variant: host.statusName ? STATUSES[host.statusName].tone : host.variant,
      placement: host.placement ?? host.ribbon ?? host.fixed ?? '',
    };
  }
  /** Lists what changed between two snapshots: text or count, status, tone and anchor. */
  private getChangeList(before: ChangeSnapshot, now: ChangeSnapshot): string[] {
    const host = getBadgeHost(this);
    const changes: string[] = [];
    const none = host.i18n.message('badgeNone');
    const statusName = (status: string): string =>
      status ? host.getStatusText(status as WarBadgeStatus) : none;
    if (before.text !== now.text) {
      if (NUMERIC.test(before.text) && NUMERIC.test(now.text)) {
        const delta =
          Number(normalizeDigits(now.text)) -
          Number(normalizeDigits(before.text));
        changes.push(
          host.i18n.message(delta > 0 ? 'badgeChangeCountUp' : 'badgeChangeCountDown', {
            delta: host.formatDigits(String(Math.abs(delta))),
            from: before.text,
            to: now.text,
          }),
        );
      } else
        changes.push(
          host.i18n.message('badgeChangeText', { from: before.text, to: now.text }),
        );
    }
    if (before.status !== now.status)
      changes.push(
        before.status
          ? host.i18n.message('badgeChangeStatusFrom', {
              from: statusName(before.status),
              to: statusName(now.status),
            })
          : host.i18n.message('badgeChangeStatusSet', { to: statusName(now.status) }),
      );
    if (before.variant !== now.variant)
      changes.push(
        host.i18n.message('badgeChangeTone', { from: before.variant, to: now.variant }),
      );
    if (before.placement !== now.placement)
      changes.push(
        host.i18n.message('badgeChangeAnchor', {
          from: before.placement ? host.getCornerText(before.placement) : none,
          to: now.placement ? host.getCornerText(now.placement) : none,
        }),
      );
    return changes;
  }

  /**
   * Summarises, in words, what changed since the last call (or since the badge
   * was first rendered), stores it in `changeSummary` and sends it to the
   * polite live region.
   */
  describeChanges(): string {
    const host = getBadgeHost(this);
    const before = host.baseline ?? this.getSnapshot();
    const now = this.getSnapshot();
    const changes = this.getChangeList(before, now);
    const listed = changes.slice(0, MAX_LISTED_CHANGES);
    if (changes.length > listed.length)
      listed.push(
        host.i18n.message('badgeChangeMore', { n: changes.length - listed.length }),
      );
    const summary = listed.length
      ? host.i18n.message('badgeChanged', { changes: listed.join('; ') })
      : host.i18n.message('badgeNoChanges');
    host.baseline = now;
    host.changeSummary = summary;
    this.updateAnnouncement('summary', summary);
    return summary;
  }
  /** Groups a burst of messages (the latest per key) into one live-region update. */
  private updateAnnouncement(key: string, message: string): void {
    const host = getBadgeHost(this);
    host.pending.set(key, message);
    host.closeTimer(host.messageTimer);
    host.messageTimer = host.createTimer(() => {
      host.messageTimer = undefined;
      const message = [...host.pending.values()].join('. ');
      host.pending.clear();
      host.announcement = message;
      if (message) host.emit('announce', { message });
    }, ANNOUNCE_DELAY_MS);
  }
  override disconnectedCallback(): void {
    const host = getBadgeHost(this);
    clearTimeout(host.messageTimer);
    host.messageTimer = undefined;
    host.pending.clear();
    super.disconnectedCallback();
  }
  private updateTooltip(): void {
    const host = getBadgeHost(this);
    const open =
      this.focusable &&
      !host.dismissed &&
      !host.isDetailsDismissed &&
      (host.isHovered || (host.isFocused && host.showOnFocus) || host.isPinned);
    const opened = open && !host.isTooltipOpen;
    host.isTooltipOpen = open;
    if (opened) host.handleInteraction('tooltip');
  }
  private emitStep(message: string): void {
    const host = getBadgeHost(this);
    if (host.announce && host.announceLevel !== 'off')
      this.updateAnnouncement('step', message);
  }
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const host = getBadgeHost(this);
    if (
      host.dismissible &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      this.dismiss();
      return;
    }
    if (!this.focusable || event.isComposing || event.repeat) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const entry = BADGE_KEYMAP.find((item) => item.key === event.key);
    if (!entry) return;
    if (entry.action === 'dismiss-details') {
      if (!host.isTooltipOpen) return;
      host.isDetailsDismissed = true;
      host.isPinned = false;
      event.stopPropagation();
      this.emitStep('Details dismissed');
    } else {
      // Inner links and buttons keep Enter and Space for their own action.
      if (!this.selfFocusable) return;
      event.preventDefault();
      if (host.isTooltipOpen) {
        host.isDetailsDismissed = true;
        host.isPinned = false;
        this.emitStep('Details hidden');
      } else {
        host.isDetailsDismissed = false;
        host.isPinned = true;
        this.emitStep(`Details shown: ${host.tooltip}`);
      }
    }
    this.updateTooltip();
    host.emit('key-action', { key: event.key, action: entry.action });
  };
}
