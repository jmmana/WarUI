import type * as Flip from './features/flip.js';
import type * as Clear from './features/clear.js';
import type * as Aggregate from './features/aggregate.js';
import { ANNOUNCE_DELAY, MAX_COUNT } from './badge-constants.js';
import { resolveSafeHref, setSeen, parseOffset } from './badge-storage.js';
import type { WarBadgeInteractionDetail, WarBadgeChangeReason, WarBadgeChangeDetail, WarBadgeDismissDetail, WarBadgeClickDetail } from './badge-types.js';
import { clamp } from '../../base/variants.js';
import type { PropertyValues } from 'lit';
import { getBadgeHost, getBadgeElement } from './badge-host.js';
import { BadgeBaseContent } from './badge-base-content.js';

/** Counter actions, anchoring and the update lifecycle of the badge. */
export abstract class BadgeBaseActions extends BadgeBaseContent {
  /** Text of the counter, or undefined when the badge has no `value` or `count`. */
  private get counterText(): string | undefined {
    const host = getBadgeHost(this);
    const display = host.content.display;
    return display === '' ? undefined : display;
  }
  private setAnnouncementTimer(immediate: boolean): void {
    const host = getBadgeHost(this);
    host.closeTimer(host.announceTimer);
    host.announceTimer = undefined;
    const settle = (): void => {
      host.announceTimer = undefined;
      host.announced = [this.counterText ?? '', host.labelText]
        .join(' ')
        .trim();
    };
    if (immediate) settle();
    else host.announceTimer = host.createTimer(settle, ANNOUNCE_DELAY);
  }
  private get isLink(): boolean {
    const host = getBadgeHost(this);
    return host.href != null && resolveSafeHref(host.href) !== undefined;
  }
  private get isControl(): boolean {
    const host = getBadgeHost(this);
    return this.isLink || host.clickable;
  }
  /** Reports a user interaction to the host; the payload is plain data. */
  private handleInteraction(action: WarBadgeInteractionDetail['action']): void {
    const host = getBadgeHost(this);
    host.emit<WarBadgeInteractionDetail>('interaction', {
      action,
      value: host.value ?? null,
    });
  }
  /**
   * Sets the count through the API: clamps to `0..max`, reports `overflow` and
   * emits `war-change`. Returns false when nothing changed.
   */
  private setValue(raw: number, reason: WarBadgeChangeReason): boolean {
    const host = getBadgeHost(this);
    if (!Number.isFinite(raw)) return false;
    const rounded = Math.round(raw);
    const next = clamp(rounded, 0, host.max);
    const over = rounded > host.max;
    const previous = host.value ?? 0;
    if (next === host.value && over === host.isOverflow) return false;
    host.pendingOverflow = over;
    host.isOverflow = over;
    host.value = next;
    host.emit<WarBadgeChangeDetail>('change', {
      value: next,
      previous,
      reason,
    });
    return true;
  }
  /** Raises the count by `by` (default 1), bounded by `max`. Invalid amounts are ignored. */
  increment(by = 1): number {
    const host = getBadgeHost(this);
    if (typeof by === 'number' && Number.isFinite(by))
      this.setValue((host.value ?? 0) + by, 'increment');
    return host.value ?? 0;
  }
  /** Lowers the count by `by` (default 1), never below 0. Invalid amounts are ignored. */
  decrement(by = 1): number {
    const host = getBadgeHost(this);
    if (typeof by === 'number' && Number.isFinite(by))
      this.setValue((host.value ?? 0) - by, 'decrement');
    return host.value ?? 0;
  }
  /** Sets the count back to 0. */
  reset(): number {
    const host = getBadgeHost(this);
    this.setValue(0, 'reset');
    return host.value ?? 0;
  }
  /** Marks the count as read: sets it to 0 and, with `persist-key`, remembers it. */
  clear(): boolean {
    const host = getBadgeHost(this);
    if (host.value == null || host.value === 0) return false;
    const previous = host.value;
    const changed = this.setValue(0, 'clear');
    if (changed) {
      host.seen = Math.min(host.seen + previous, MAX_COUNT);
      if (host.persistKey) setSeen(host.persistKey, host.seen);
      this.handleInteraction('clear');
    }
    return changed;
  }
  /** Forgets the persisted "seen" total. */
  resetSeen(): void {
    const host = getBadgeHost(this);
    host.seen = 0;
    setSeen(host.persistKey, undefined);
  }
  /** Hides the badge after a cancelable `war-dismiss`. Repeated calls do nothing. */
  dismiss(): boolean {
    const host = getBadgeHost(this);
    if (host.dismissed || host.disabled) return false;
    if (
      !host.emit<WarBadgeDismissDetail>(
        'dismiss',
        { value: host.value ?? null },
        { cancelable: true },
      )
    )
      return false;
    host.dismissed = true;
    this.closeTip();
    this.handleInteraction('dismiss');
    return true;
  }
  /** Undoes a dismissal. */
  restore(): boolean {
    const host = getBadgeHost(this);
    if (!host.dismissed) return false;
    host.dismissed = false;
    this.handleInteraction('restore');
    return true;
  }
  /** Closes the tooltip and forgets every reason it was open. */
  private closeTip(): void {
    const host = getBadgeHost(this);
    clearTimeout(host.tipTimer);
    host.tipTimer = undefined;
    host.isHovered = host.isFocused = host.isPinned = host.isDetailsDismissed = false;
    host.isTooltipOpen = false;
  }
  private readonly handleControlClick = (event: MouseEvent): void => {
    const host = getBadgeHost(this);
    if (host.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const type = this.isLink ? 'link' : 'button';
    if (
      !host.emit<WarBadgeClickDetail>('click', { type }, { cancelable: true })
    ) {
      event.preventDefault();
      return;
    }
    this.handleInteraction('click');
  };
  private readonly handleDismissClick = (event: MouseEvent): void => {
    // Closing the badge must not also activate its host.
    event.stopPropagation();
    this.dismiss();
  };
  /** Binds `clear-on` and `aggregate` to the current host and attributes. */
  private syncIntegration(): void {
    this.feature<typeof Clear>('clear')?.bindClear(getBadgeElement(this));
    this.feature<typeof Aggregate>('aggregate')?.syncAggregate(getBadgeElement(this));
  }
  /** True when the badge is anchored to a corner of its host. */
  private get placed(): boolean {
    const host = getBadgeHost(this);
    return (
      host.placement != null &&
      !host.ribbon &&
      !host.fixed &&
      !host.standalone &&
      !host.inline
    );
  }
  private setHostVar(name: string, value: string | undefined): void {
    const host = getBadgeHost(this);
    if (value !== undefined) {
      this.style.setProperty(name, value);
      host.hostVars.add(name);
    } else if (host.hostVars.delete(name)) this.style.removeProperty(name);
  }
  /** True when an ancestor up to the containing block would clip the overhang. */
  private isClippedByAncestor(): boolean {
    const view = this.ownerDocument.defaultView;
    if (!view) return false;
    for (let node = this.parentElement; node; node = node.parentElement) {
      const style = view.getComputedStyle(node);
      if (
        [style.overflow, style.overflowX, style.overflowY].some(
          (value) => value && value !== 'visible',
        )
      )
        return true;
      if (style.position && style.position !== 'static') return false;
    }
    return false;
  }
  /** Applies offsets, layer, clip containment and auto-flip to the host element. */
  private syncAnchoring(): void {
    const host = getBadgeHost(this);
    this.setHostVar('--war-badge-offset-x', parseOffset(host.offsetX));
    this.setHostVar('--war-badge-offset-y', parseOffset(host.offsetY));
    this.setHostVar(
      '--war-badge-z-index',
      host.zIndex != null ? String(host.zIndex) : undefined,
    );
    this.toggleAttribute(
      'data-contained',
      this.placed && !host.clip && this.isClippedByAncestor(),
    );
    this.feature<typeof Flip>('flip')?.syncFlip(getBadgeElement(this));
  }
  protected override updated(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    this.setAttribute('data-health', host.health);
    if (
      changed.has('lazyParts') ||
      changed.has('resizeMode') ||
      changed.has('minSize')
    )
      host.syncObservers();
    host.emitContentChange();
    host.syncTheme();
    host.syncBaseVars();
    host.syncStates();
    this.syncAnchoring();
    host.computeContrast();
    if (changed.has('clearOn') || !host.hasBoundIntegration)
      this.feature<typeof Clear>('clear')?.bindClear(getBadgeElement(this));
    if (changed.has('aggregate') || !host.hasBoundIntegration)
      this.feature<typeof Aggregate>('aggregate')?.syncAggregate(getBadgeElement(this));
    host.hasBoundIntegration = true;
    if (changed.has('column'))
      this.setHostVar(
        '--war-badge-column-size',
        host.column != null ? String(host.column) : undefined,
      );
    this.toggleAttribute('data-empty', host.hideZero && host.value === 0);
    this.syncDescription(changed);
  }
  /** Warns about a nameless badge, hides a stale tooltip and announces a changed description. */
  private syncDescription(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (
      (changed.has('label') ||
        changed.has('text') ||
        changed.has('icon') ||
        changed.has('status')) &&
      !host.label.trim() &&
      !host.visibleText &&
      !host.icon
    ) {
      host.emitWarning('a badge without visible text needs a label.');
    }
    if (!host.focusable && (host.isHovered || host.isFocused || host.isPinned)) {
      this.closeTip();
    }
    host.baseline ??= host.getSnapshot();
    const description = host.describe();
    if (host.lastDescription === undefined) host.lastDescription = description;
    else if (description !== host.lastDescription) {
      host.lastDescription = description;
      if (host.announce && host.announceLevel !== 'off') {
        const message =
          host.announceLevel === 'verbose' ? description : host.accessibleName;
        if (message) host.updateAnnouncement('content', message);
      }
    }
  }
}
