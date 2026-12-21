import type { PropertyValues } from 'lit';
import { resolveSafeHref, loadSeen } from './badge-storage.js';
import { enumOr, clamp } from '../../base/variants.js';
import { BADGE_CLEAR_ON, MAX_TOOLTIP_DELAY, DEFAULT_TOOLTIP_DELAY, MAX_TOOLTIP_LENGTH, MAX_COLUMN, MAX_COUNT, DEFAULT_MAX, BADGE_SIZES } from './badge-constants.js';
import { isAsyncSource } from './badge-source.js';
import type { WarBadgeChangeDetail } from './badge-types.js';
import { type WarBadgeState, BADGE_STATES, resolveBadgeTheme, inheritedDensity } from './badge-theme.js';
import { syncStateAttributes } from '../../base/states.js';
import { parseCustomSize, isValidColor } from './badge-color.js';
import { getBadgeHost } from './badge-host.js';
import { BadgeBaseValidation } from './badge-base-validation.js';

/** Interaction validation, connection and async source binding of the badge. */
export abstract class BadgeBaseLifecycle extends BadgeBaseValidation {
  /** Validates the interaction and integration attributes (links, counter, tooltip, column, persistence). */
  private applyInteractionRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    this.applyControlRules(changed);
    this.applyValueRules(changed);
    this.applySeenTotal(changed);
    if (
      (changed.has('value') || changed.has('max') || changed.has('live')) &&
      host.live &&
      host.counterText !== undefined
    )
      host.setAnnouncementTimer(!this.hasUpdated);
    host.syncContent();
  }
  /** Validates the link, counter-clearing, tooltip, dismiss, column and text properties. */
  private applyControlRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (
      changed.has('href') &&
      host.href != null &&
      resolveSafeHref(host.href) === undefined
    ) {
      host.emitWarning('invalid or unsafe href ignored.');
      host.href = undefined;
    }
    if (changed.has('clearOn'))
      host.clearOn = enumOr(host.clearOn, BADGE_CLEAR_ON, 'none');
    if (changed.has('tooltipDelay'))
      host.tooltipDelay = Math.round(
        clamp(
          Number(host.tooltipDelay),
          0,
          MAX_TOOLTIP_DELAY,
          DEFAULT_TOOLTIP_DELAY,
        ),
      );
    if (changed.has('tooltip') && host.tooltip.length > MAX_TOOLTIP_LENGTH)
      host.tooltip = host.tooltip.slice(0, MAX_TOOLTIP_LENGTH).trim();
    if (changed.has('dismissLabel') && typeof host.dismissLabel !== 'string')
      host.dismissLabel = 'Dismiss';
    if (changed.has('column') && host.column != null) {
      const columns = Number(host.column);
      if (!Number.isFinite(columns) || columns < 1) {
        host.emitWarning(`invalid column "${String(host.column)}" ignored.`);
        host.column = undefined;
      } else host.column = Math.min(Math.round(columns), MAX_COLUMN);
    }
    if (changed.has('text') && typeof host.text !== 'string')
      host.text = typeof host.text === 'number' ? String(host.text) : '';
  }
  /** Validates the async source, maximum and value, and tracks overflow. */
  private applyValueRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('value')) {
      if (isAsyncSource(host.value)) {
        host.asyncSource = host.value;
        host.value = undefined;
        host.loadAsyncSource();
      } else if (host.asyncSource !== undefined) {
        host.asyncSource = undefined;
        this.closeAsyncSource();
        host.asyncStatus = 'idle';
        host.resolved = undefined;
      }
    }
    if (changed.has('max'))
      host.max = Math.round(clamp(Number(host.max), 1, MAX_COUNT, DEFAULT_MAX));
    if (host.value === null) host.value = undefined;
    if ((changed.has('value') || changed.has('max')) && host.value != null) {
      const raw = Number(host.value);
      if (!Number.isFinite(raw)) {
        host.emitWarning(`invalid value "${String(host.value)}" ignored.`);
        host.value = changed.get('value') as typeof host.value;
        host.pendingOverflow = undefined;
      } else {
        const rounded = Math.round(raw);
        const over = rounded > host.max;
        host.value = clamp(rounded, 0, host.max);
        host.isOverflow =
          host.pendingOverflow ??
          (changed.has('value') ? over : host.isOverflow || over);
        host.pendingOverflow = undefined;
      }
    }
  }
  /** Subtracts the persisted seen total from the value when the persist key changes. */
  private applySeenTotal(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('persistKey')) {
      host.seen = loadSeen(host.persistKey);
      if (host.seen > 0 && host.value != null) {
        const previous = host.value;
        const next = Math.max(0, previous - host.seen);
        if (next !== previous) {
          host.value = next;
          host.isOverflow = false;
          host.emit<WarBadgeChangeDetail>('change', {
            value: next,
            previous,
            reason: 'restore',
          });
        }
      }
    }
  }
  override connectedCallback(): void {
    const host = getBadgeHost(this);
    super.connectedCallback();
    this.disposables.add(this.closeTimers);
    this.disposables.add(() => this.closeAsyncSource());
    this.disposables.add(() => {
      host.closeTimer(host.popTimer);
      host.popTimer = undefined;
      this.removeAttribute('data-pop');
    });
    if (this.hasUpdated && host.asyncSource !== undefined) host.loadAsyncSource();
    if (this.hasUpdated) {
      host.syncAnchoring();
      host.syncIntegration();
    }
    this.disposables.add(() => host.closeObservers());
    host.syncObservers();
    this.syncStateListeners();
  }
  private syncStateListeners(): void {
    const host = getBadgeHost(this);
    const on = (type: string, handler: (event: Event) => void): void => {
      this.addEventListener(type, handler);
      this.disposables.add(() => this.removeEventListener(type, handler));
    };
    const leave = (): void => this.removeAttribute('data-tooltip-dismissed');
    on('pointerenter', () => this.setInteraction({ hovered: true }));
    on('pointerleave', () => {
      leave();
      this.setInteraction({ hovered: false });
    });
    on('focusin', () => this.setInteraction({ focused: true }));
    on('focusout', () => {
      leave();
      this.setInteraction({ focused: false });
    });
    on('keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Escape' && host.isSlottedTooltip)
        this.setAttribute('data-tooltip-dismissed', '');
    });
  }
  private setInteraction(change: {
    hovered?: boolean;
    focused?: boolean;
  }): void {
    const host = getBadgeHost(this);
    host.isStateHovered = change.hovered ?? host.isStateHovered;
    host.isStateFocused = change.focused ?? host.isStateFocused;
    this.syncStates();
  }
  /** True when there is nothing to show: no text, icon or status. */
  private get isEmpty(): boolean {
    const host = getBadgeHost(this);
    return (
      host.dot || (!host.visibleText && host.icon === '' && !host.isSlottedIcon)
    );
  }
  /** The states that currently apply, in the documented order. */
  get states(): readonly WarBadgeState[] {
    const host = getBadgeHost(this);
    const active: Record<WarBadgeState, boolean> = {
      hovered: host.isStateHovered,
      focused: host.isStateFocused,
      selected: host.selected,
      disabled: host.disabled,
      loading: host.loading,
      empty: this.isEmpty,
    };
    return BADGE_STATES.filter((name) => active[name]);
  }
  /** Reflects the states as `data-state` (always) and `:state()` (when supported). */
  private syncStates(): void {
    const host = getBadgeHost(this);
    syncStateAttributes(this, host.internals, this.states, BADGE_STATES);
  }
  /** The theme the badge currently renders in. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    const host = getBadgeHost(this);
    const view = this.ownerDocument.defaultView;
    return resolveBadgeTheme(
      this,
      host.theme ?? 'auto',
      view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    );
  }
  /** Mirrors `theme` and `density` onto the host so tokens switch in pure CSS. */
  private syncTheme(): void {
    const host = getBadgeHost(this);
    if (host.theme && host.theme !== 'auto') {
      this.setAttribute('data-war-theme', host.theme);
      host.isThemeApplied = true;
    } else if (host.isThemeApplied) {
      this.removeAttribute('data-war-theme');
      host.isThemeApplied = false;
    }
    const density = host.density ?? inheritedDensity(this);
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
  }
  /** Custom properties of the base part, set through the CSSOM so no inline style attribute is serialised. */
  private syncBaseVars(): void {
    const host = getBadgeHost(this);
    const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    if (!base) return;
    const custom = host.customFill;
    const customSize = parseCustomSize(host.size);
    const ringValue = String(host.ringColor ?? '').trim();
    const values: Record<string, string | undefined> = {
      '--war-badge-custom-size':
        !enumOr(host.size, BADGE_SIZES, undefined) && customSize !== undefined
          ? `${customSize}px`
          : undefined,
      '--war-badge-custom-value': custom?.value,
      '--war-badge-custom-foreground': host.customForeground,
      '--war-badge-ring-custom': isValidColor(ringValue)
        ? ringValue
        : undefined,
      '--war-badge-pulse-count': host.pulse
        ? String(host.pulseCount)
        : undefined,
    };
    for (const [name, value] of Object.entries(values)) {
      if (value !== undefined) {
        if (base.style.getPropertyValue(name) !== value)
          base.style.setProperty(name, value);
        host.baseVars.add(name);
      } else if (host.baseVars.delete(name)) base.style.removeProperty(name);
    }
  }
  private readonly closeTimers = (): void => {
    const host = getBadgeHost(this);
    host.closeTimer(host.tipTimer);
    host.closeTimer(host.announceTimer);
    host.closeTimer(host.messageTimer);
    host.tipTimer = undefined;
    host.announceTimer = undefined;
    host.messageTimer = undefined;
  };
  private closeAsyncSource(): void {
    const host = getBadgeHost(this);
    host.asyncToken += 1;
    const cancel = host.cancelAsync;
    host.cancelAsync = undefined;
    cancel?.();
  }
}
