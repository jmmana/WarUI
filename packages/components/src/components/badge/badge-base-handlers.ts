import { isValidColor, isValidGradient, parseColorStops, computeContrastRatio } from './badge-color.js';
import { WAR_BADGE_ICONS, STATUSES, MIN_CONTRAST } from './badge-constants.js';
import type { WarBadgeIcon, WarBadgeStatus, WarBadgePerf } from './badge-types.js';
import { DEFAULT_RENDER_BUDGET_MS, observeVisibility, observeSize, type WarBadgeHealth } from './reliability.js';
import type { PropertyValues } from 'lit';
import { measureUpdate, applyUpdateData } from '../../base/reliability-kit.js';
import { getBadgeHost, getBadgeClass } from './badge-host.js';
import { BadgeBaseAccessibility } from './badge-base-accessibility.js';

/** Pointer, slot and observer handlers and the pause lifecycle of the badge. */
export abstract class BadgeBaseHandlers extends BadgeBaseAccessibility {
  private readonly handleFocus = (): void => {
    const host = getBadgeHost(this);
    host.isFocused = true;
    host.isDetailsDismissed = false;
    host.updateTooltip();
  };
  private readonly handleBlur = (): void => {
    const host = getBadgeHost(this);
    host.isFocused = host.isPinned = host.isDetailsDismissed = false;
    host.updateTooltip();
  };
  private readonly handlePointerEnter = (event: Event): void => {
    const host = getBadgeHost(this);
    // Touch has no hover: the tooltip is reached through focus instead.
    if ((event as PointerEvent).pointerType === 'touch') return;
    host.isDetailsDismissed = false;
    clearTimeout(host.tipTimer);
    const enter = (): void => {
      host.tipTimer = undefined;
      host.isHovered = true;
      host.updateTooltip();
    };
    if (host.tooltipDelay === 0 || !host.focusable) enter();
    else host.tipTimer = setTimeout(enter, host.tooltipDelay);
  };
  private readonly handlePointerLeave = (): void => {
    const host = getBadgeHost(this);
    clearTimeout(host.tipTimer);
    host.tipTimer = undefined;
    host.isHovered = host.isDetailsDismissed = false;
    host.updateTooltip();
  };
  /** The validated custom colour or gradient, if any. */
  private get customFill():
    { value: string; kind: 'solid' | 'gradient' } | undefined {
    const host = getBadgeHost(this);
    const value = String(host.color ?? '').trim();
    if (isValidColor(value)) return { value, kind: 'solid' };
    if (isValidGradient(value)) return { value, kind: 'gradient' };
    return undefined;
  }
  private get customForeground(): string | undefined {
    const host = getBadgeHost(this);
    const value = String(host.foreground ?? '').trim();
    return isValidColor(value) ? value : undefined;
  }
  /** Glyph of a built-in icon name; any other text is shown as given. */
  private get iconGlyph(): string {
    const host = getBadgeHost(this);
    return Object.prototype.hasOwnProperty.call(WAR_BADGE_ICONS, host.icon)
      ? WAR_BADGE_ICONS[host.icon as WarBadgeIcon]
      : host.icon;
  }
  private get statusName(): WarBadgeStatus | undefined {
    const host = getBadgeHost(this);
    return host.status && host.status in STATUSES ? host.status : undefined;
  }
  private get visibleText(): string {
    const host = getBadgeHost(this);
    return (
      host.slottedText ||
      host.counterText ||
      host.text.trim() ||
      this.statusName ||
      ''
    );
  }
  /** Advisory contrast check of the custom colour against the text colour. */
  private computeContrast(): void {
    const host = getBadgeHost(this);
    const fill = this.customFill;
    let isWarning = false;
    if (fill && (fill.kind === 'gradient' || host.appearance === 'filled')) {
      const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
      const foreground =
        this.customForeground ??
        (base
          ? this.ownerDocument.defaultView?.getComputedStyle(base).color
          : undefined);
      if (foreground) {
        const ratios = (
          fill.kind === 'gradient' ? parseColorStops(fill.value) : [fill.value]
        )
          .map((stop) => computeContrastRatio(stop, foreground))
          .filter((ratio): ratio is number => ratio !== undefined);
        isWarning = ratios.length > 0 && Math.min(...ratios) < MIN_CONTRAST;
      }
    }
    if (isWarning !== this.hasAttribute('data-contrast-warning'))
      this.toggleAttribute('data-contrast-warning', isWarning);
    if (isWarning)
      host.emitWarning(
        `the custom colour has less than ${MIN_CONTRAST}:1 contrast with its text.`,
      );
  }
  private readonly handleSlot = (event: Event): void => {
    const host = getBadgeHost(this);
    const slot = event.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    if (slot.name === 'icon') {
      host.isSlottedIcon = nodes.length > 0;
    } else if (slot.name === 'tooltip') {
      host.isSlottedTooltip = nodes.length > 0;
    } else if (slot.name === 'empty') {
      host.isSlottedEmpty = nodes.length > 0;
    } else {
      host.slottedText = nodes
        .map((node) => node.textContent ?? '')
        .join('')
        .trim();
    }
  };
  /** Time budget in milliseconds for one render. */
  private get budget(): number {
    const host = getBadgeHost(this);
    const value = Number(host.renderBudget);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_RENDER_BUDGET_MS;
  }
  /** Render timing since the badge was created. */
  get perf(): WarBadgePerf {
    const host = getBadgeHost(this);
    const { renders, totalMs, lastMs, maxMs, overBudget, layoutReads } =
      host.stats;
    return {
      renders,
      lastMs,
      maxMs,
      averageMs: renders === 0 ? 0 : totalMs / renders,
      budgetMs: this.budget,
      overBudget,
      layoutReads,
    };
  }
  protected override shouldUpdate(changed: PropertyValues): boolean {
    const host = getBadgeHost(this);
    if (!host.paused) {
      host.heldChanges.clear();
      return true;
    }
    for (const key of changed.keys()) host.heldChanges.set(key, true);
    return false;
  }
  protected override update(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    measureUpdate(
      host.activeClock,
      host.stats,
      this.budget,
      () => super.update(changed),
      (error) => host.handleFault('update', error),
    );
  }
  /** Stops rendering; changes are applied together on `resume()`. */
  pause(): void {
    const host = getBadgeHost(this);
    host.paused = true;
    this.setAttribute('paused', '');
  }
  /** Applies the changes made while paused in one render. */
  resume(): void {
    const host = getBadgeHost(this);
    host.paused = false;
    this.removeAttribute('paused');
    this.requestUpdate();
  }
  /** Sets several properties in one render; unknown names are ignored. Returns when rendered. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    const host = getBadgeHost(this);
    applyUpdateData(
      this,
      Object.fromEntries(getBadgeClass(this).elementProperties),
      changes,
      (message) => host.emitWarning(message),
    );
    return this.updateComplete;
  }
  /** Removes the badge, stops every observer and timer and returns focus to `focusReturn`. */
  destroy(): void {
    const host = getBadgeHost(this);
    let isFocused = false;
    try {
      isFocused = this.matches(':focus-within');
    } catch {
      isFocused = false;
    }
    this.remove();
    this.closeObservers();
    host.log.clear();
    if (isFocused) host.focusReturn?.focus();
  }
  private syncObservers(): void {
    const host = getBadgeHost(this);
    this.closeObservers();
    if (host.lazyParts && !host.isPartsReady) {
      host.stopVisible = observeVisibility(this, (visible) => {
        if (visible) host.isPartsReady = true;
      });
      if (host.isPartsReady) this.closeObservers();
    }
    if (host.resizeMode === 'observe' || host.resizeMode === 'adapt')
      host.stopSize = observeSize(this, (size) => {
        host.lastSize = size;
        host.isCompact =
          host.resizeMode === 'adapt' &&
          host.minSize > 0 &&
          size.width < host.minSize;
      });
  }
  private closeObservers(): void {
    const host = getBadgeHost(this);
    host.stopVisible?.();
    host.stopVisible = undefined;
    host.stopSize?.();
    host.stopSize = undefined;
  }
  /** The view state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarBadgeHealth {
    const host = getBadgeHost(this);
    if (host.errorInfo) return 'error';
    if (host.loading || (host.isAsync && host.asyncStatus === 'loading'))
      return 'loading';
    if (host.isInvalid) return 'invalid';
    if (host.isAsync && host.asyncStatus === 'error') return 'partial';
    if (host.baseContent.display === '' && host.hasNoContent) return 'empty';
    return 'ready';
  }
}
