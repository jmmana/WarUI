import { NUMERIC, BADGE_KEYMAP, STATUSES, MAX_LISTED_CHANGES, ANNOUNCE_DELAY_MS } from './badge-constants.js';
import type { ChangeSnapshot, WarBadgeStatus } from './badge-types.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { repeat } from 'lit/directives/repeat.js';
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
  private details(): string[] {
    const host = getBadgeHost(this);
    const visible = host.visibleText;
    const parts: string[] = [];
    if (!visible && !host.icon && !host.slottedIcon)
      parts.push(host.t('badgeDot'));
    else if (NUMERIC.test(visible))
      parts.push(host.t('badgeCount', { value: visible }));
    const status = host.statusName;
    if (
      status &&
      host.statusText(status).toLowerCase() !== visible.toLowerCase()
    )
      parts.push(host.t('badgeStatusIs', { status: host.statusText(status) }));
    if (host.ribbon)
      parts.push(
        host.t('badgeRibbonAt', { corner: host.cornerText(host.ribbon) }),
      );
    else if (host.fixed)
      parts.push(
        host.t('badgeFixedTo', { corner: host.cornerText(host.fixed) }),
      );
    else if (host.placed && host.placement)
      parts.push(
        host.t('badgeAnchoredTo', { corner: host.cornerText(host.placement) }),
      );
    return parts;
  }
  /** The full state of the badge as one sentence: name, count or dot, status and anchor. */
  describe(): string {
    return [this.accessibleName, ...this.details()].filter(Boolean).join('; ');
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
        label: host.t('badgeAltHover'),
      },
      {
        pointer: 'leave',
        keys: ['Escape'],
        label: host.t('badgeAltLeave'),
      },
    ];
  }
  private snapshot(): ChangeSnapshot {
    const host = getBadgeHost(this);
    return {
      text: host.visibleText,
      status: host.statusName ?? '',
      variant: host.statusName ? STATUSES[host.statusName].tone : host.variant,
      placement: host.placement ?? host.ribbon ?? host.fixed ?? '',
    };
  }
  /** Lists what changed between two snapshots: text or count, status, tone and anchor. */
  private listChanges(before: ChangeSnapshot, now: ChangeSnapshot): string[] {
    const host = getBadgeHost(this);
    const changes: string[] = [];
    const none = host.t('badgeNone');
    const statusName = (status: string): string =>
      status ? host.statusText(status as WarBadgeStatus) : none;
    if (before.text !== now.text) {
      if (NUMERIC.test(before.text) && NUMERIC.test(now.text)) {
        const delta =
          Number(normalizeDigits(now.text)) -
          Number(normalizeDigits(before.text));
        changes.push(
          host.t(delta > 0 ? 'badgeChangeCountUp' : 'badgeChangeCountDown', {
            delta: host.digits(String(Math.abs(delta))),
            from: before.text,
            to: now.text,
          }),
        );
      } else
        changes.push(
          host.t('badgeChangeText', { from: before.text, to: now.text }),
        );
    }
    if (before.status !== now.status)
      changes.push(
        before.status
          ? host.t('badgeChangeStatusFrom', {
              from: statusName(before.status),
              to: statusName(now.status),
            })
          : host.t('badgeChangeStatusSet', { to: statusName(now.status) }),
      );
    if (before.variant !== now.variant)
      changes.push(
        host.t('badgeChangeTone', { from: before.variant, to: now.variant }),
      );
    if (before.placement !== now.placement)
      changes.push(
        host.t('badgeChangeAnchor', {
          from: before.placement ? host.cornerText(before.placement) : none,
          to: now.placement ? host.cornerText(now.placement) : none,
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
    const before = host.baseline ?? this.snapshot();
    const now = this.snapshot();
    const changes = this.listChanges(before, now);
    const listed = changes.slice(0, MAX_LISTED_CHANGES);
    if (changes.length > listed.length)
      listed.push(
        host.t('badgeChangeMore', { n: changes.length - listed.length }),
      );
    const summary = listed.length
      ? host.t('badgeChanged', { changes: listed.join('; ') })
      : host.t('badgeNoChanges');
    host.baseline = now;
    host.changeSummary = summary;
    this.queueAnnouncement('summary', summary);
    return summary;
  }
  /** Groups a burst of messages (the latest per key) into one live-region update. */
  private queueAnnouncement(key: string, message: string): void {
    const host = getBadgeHost(this);
    host.pending.set(key, message);
    host.cancel(host.messageTimer);
    host.messageTimer = host.later(() => {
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
  private refreshTooltip(): void {
    const host = getBadgeHost(this);
    const open =
      this.focusable &&
      !host.dismissed &&
      !host.detailsDismissed &&
      (host.hovered || (host.focused && host.showOnFocus) || host.pinned);
    const opened = open && !host.tooltipOpen;
    host.tooltipOpen = open;
    if (opened) host.interact('tooltip');
  }
  private step(message: string): void {
    const host = getBadgeHost(this);
    if (host.announce && host.announceLevel !== 'off')
      this.queueAnnouncement('step', message);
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
      if (!host.tooltipOpen) return;
      host.detailsDismissed = true;
      host.pinned = false;
      event.stopPropagation();
      this.step('Details dismissed');
    } else {
      // Inner links and buttons keep Enter and Space for their own action.
      if (!this.selfFocusable) return;
      event.preventDefault();
      if (host.tooltipOpen) {
        host.detailsDismissed = true;
        host.pinned = false;
        this.step('Details hidden');
      } else {
        host.detailsDismissed = false;
        host.pinned = true;
        this.step(`Details shown: ${host.tooltip}`);
      }
    }
    this.refreshTooltip();
    host.emit('key-action', { key: event.key, action: entry.action });
  };
}
