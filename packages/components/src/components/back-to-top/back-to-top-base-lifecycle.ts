import type { PropertyValues } from 'lit';
import { measureUpdate } from '../../base/reliability-kit.js';
import { validLocale, BACK_TO_TOP_BIDI, BACK_TO_TOP_PSEUDO_LOCALES, BACK_TO_TOP_WRITING_MODES, type WarBackToTopLocaleChangeDetail } from './back-to-top-locale.js';
import { enumOr, WAR_TONES, WAR_APPEARANCES, WAR_SIZES, WAR_SHAPES, clamp } from '../../base/variants.js';
import { VIEWPORT_MODES, TRANSITIONS, DIRECTIONS, HASH_MODES, HASH_HISTORIES, RESTORE_MODES, DYNAMIC_HEIGHTS, ANNOUNCE_LEVELS, MOTIONS } from './back-to-top-constants.js';
import { normalizeEasing } from './scroll-motion.js';
import { POSITIONS, MODES, ICONS } from './placement.js';
import { BACK_TO_TOP_SAMPLING_METHODS, BACK_TO_TOP_RESIZE_MODES, isInvalidBackToTopValue } from './back-to-top-reliability.js';
import { BACK_TO_TOP_THEMES, BACK_TO_TOP_DENSITIES, BACK_TO_TOP_COLOR_SCALES } from './theming.js';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseLocale } from './back-to-top-base-locale.js';

/** Update lifecycle and visual state of the back-to-top button. */
export abstract class BackToTopBaseLifecycle extends BackToTopBaseLocale {
  override disconnectedCallback(): void {
    const host = getBackToTopHost(this);
    super.disconnectedCallback();
    this.removeEventListener('focusin', host.handleFocusIn);
    this.removeEventListener('focusout', host.handleFocusOut);
    this.ownerDocument.removeEventListener('keydown', host.handleShortcut);
    this.ownerDocument.removeEventListener('war-route-change', host.handleRouteChange);
    this.ownerDocument.removeEventListener('war-export-start', host.handleExportStart);
    this.ownerDocument.removeEventListener('war-export-end', host.handleExportEnd);
    host.view?.removeEventListener('popstate', host.handleRouteChange);
    host.closeTimers();
    host.unbind?.();
    host.closeObservers();
    host.active?.stop('removed');
  }
  protected override shouldUpdate(changed: PropertyValues): boolean {
    const host = getBackToTopHost(this);
    if (!host.pausedState) {
      host.heldChanges.clear();
      return true;
    }
    for (const key of changed.keys()) host.heldChanges.set(key, true);
    return false;
  }
  protected override update(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    measureUpdate(
      host.activeClock,
      host.stats,
      host.budget,
      () => super.update(changed),
      (error) => host.handleFault('update', error),
    );
  }
  protected override willUpdate(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    this.applyLocaleRules(changed);
    this.applyLookRules(changed);
    this.applyLimitRules(changed);
    if (changed.has('theme')) host.theme = enumOr(host.theme, BACK_TO_TOP_THEMES, 'auto');
    if (changed.has('density')) host.density = enumOr(host.density, BACK_TO_TOP_DENSITIES, 'comfortable');
    if (changed.has('colorScale')) host.colorScale = enumOr(host.colorScale, BACK_TO_TOP_COLOR_SCALES, 'accessible');
  }
  /** Normalises the locale, direction, writing mode and label length properties. */
  private applyLocaleRules(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    if (changed.has('locale')) host.locale = validLocale(host.locale) ?? '';
    if (changed.has('bidi')) host.bidi = enumOr(host.bidi, BACK_TO_TOP_BIDI, 'auto');
    if (changed.has('pseudoLocale'))
      host.pseudoLocale = enumOr(host.pseudoLocale, BACK_TO_TOP_PSEUDO_LOCALES, 'off');
    if (changed.has('writingMode'))
      host.writingMode = enumOr(host.writingMode, BACK_TO_TOP_WRITING_MODES, 'horizontal-tb');
    if (changed.has('maxChars'))
      host.maxChars = Number.isFinite(host.maxChars) ? Math.max(2, Math.min(80, Math.trunc(host.maxChars))) : 24;
  }
  /** Normalises the tone, shape, scroll, placement and tooltip properties. */
  private applyLookRules(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    if (changed.has('tone') && host.tone !== undefined)
      host.tone = enumOr(host.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && host.appearance !== undefined)
      host.appearance = enumOr(host.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('size')) host.size = enumOr(host.size, WAR_SIZES, 'md');
    if (changed.has('shape'))
      host.shape = enumOr(host.shape, WAR_SHAPES, 'circle');
    if (changed.has('viewportMode'))
      host.viewportMode = enumOr(host.viewportMode, VIEWPORT_MODES, 'layout');
    if (changed.has('transition'))
      host.transition = enumOr(host.transition, TRANSITIONS, 'fade');
    if (changed.has('scrollDirection'))
      host.scrollDirection = enumOr(host.scrollDirection, DIRECTIONS, 'up');
    if (changed.has('hashMode'))
      host.hashMode = enumOr(host.hashMode, HASH_MODES, 'keep');
    if (changed.has('hashHistory'))
      host.hashHistory = enumOr(host.hashHistory, HASH_HISTORIES, 'replace');
    if (changed.has('restoreScroll'))
      host.restoreScroll = enumOr(host.restoreScroll, RESTORE_MODES, 'auto');
    if (changed.has('dynamicHeight'))
      host.dynamicHeight = enumOr(host.dynamicHeight, DYNAMIC_HEIGHTS, 'fixed');
    if (changed.has('easing')) host.easing = normalizeEasing(host.easing);
    if (changed.has('position'))
      host.position = enumOr(host.position, POSITIONS, 'bottom-end');
    if (changed.has('mode')) host.mode = enumOr(host.mode, MODES, 'fixed');
    if (changed.has('icon')) host.icon = enumOr(host.icon, ICONS, 'arrow');
    if (changed.has('elevation'))
      host.elevation = Math.round(clamp(host.elevation, 0, 5, 0));
    if (changed.has('tooltipDelayMs'))
      host.tooltipDelayMs = clamp(host.tooltipDelayMs, 0, 5000, 500);
  }
  /** Normalises the render budget, lazy parts, badge, announcement and motion properties. */
  private applyLimitRules(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    if (changed.has('maxPoints')) {
      const limit = Number(host.maxPoints);
      host.maxPoints = Number.isFinite(limit) && limit > 0 ? Math.trunc(limit) : 0;
    }
    if (changed.has('sampling')) {
      const resolved = enumOr(host.sampling, BACK_TO_TOP_SAMPLING_METHODS, 'cap');
      if (resolved !== host.sampling)
        host.emitWarning(`invalid sampling "${String(host.sampling)}" fell back to "cap".`);
      host.sampling = resolved;
    }
    if (changed.has('resizeMode')) {
      const resolved = enumOr(host.resizeMode, BACK_TO_TOP_RESIZE_MODES, 'none');
      if (resolved !== host.resizeMode)
        host.emitWarning(`invalid resizeMode "${String(host.resizeMode)}" fell back to "none".`);
      host.resizeMode = resolved;
    }
    if (changed.has('minSize')) {
      const min = Number(host.minSize);
      host.minSize = Number.isFinite(min) && min > 0 ? min : 0;
    }
    if (changed.has('lazyParts')) {
      if (!host.lazyParts) host.partsReady = true;
      else if (this.isConnected && !host.stopVisible) host.partsReady = false;
    }
    if (changed.has('badge')) {
      const raw = host.badge;
      host.invalidValue = isInvalidBackToTopValue(raw);
      const max = host.maxPoints > 0 ? Number.MAX_SAFE_INTEGER : 9999;
      host.badge = clamp(raw, 0, max, 0);
    }
    if (changed.has('announceLevel'))
      host.announceLevel = enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'polite');
    if (changed.has('motion')) host.motion = enumOr(host.motion, MOTIONS, 'auto');
  }
  protected override updated(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    if (!host.unbind || changed.has('container') || changed.has('showOnJump')) {
      host.syncBindings();
    }
    if (
      changed.has('lazyParts') ||
      changed.has('resizeMode') ||
      changed.has('minSize')
    ) {
      host.syncObservers();
    }
    if (host.animated) this.removeAttribute('data-animate');
    else this.setAttribute('data-animate', 'off');
    this.toggleAttribute('data-compact', host.compact);
    if (changed.has('avoid'))
      host.avoider.watch(this.ownerDocument, host.avoid ?? '', this);
    if (changed.has('tooltip') && !host.tooltip?.trim()) host.closeTooltip();
    if (changed.has('disabled') && host.disabled) host.isConfirming = false;
    this.toggleAttribute('data-exporting', host.exporting);
    if (host.touchTargets) this.removeAttribute('data-touch-targets');
    else this.setAttribute('data-touch-targets', 'off');
    this.syncConfirmFocus();
    this.syncVisualState();
    this.applyNonce();
    this.syncLocaleState(changed);
    if (changed.size > 0) host.syncVisibility();
  }
  /** Moves focus into the confirmation dialog when it opens and back to the button when it closes. */
  private syncConfirmFocus(): void {
    const host = getBackToTopHost(this);
    if (host.isConfirming && !host.hasConfirmationOpened) {
      host.hasConfirmationOpened = true;
      queueMicrotask(() => {
        this.renderRoot.querySelector<HTMLElement>('[part=confirm]')?.focus();
      });
    } else if (!host.isConfirming && host.hasConfirmationOpened) {
      host.hasConfirmationOpened = false;
      queueMicrotask(() => this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus());
    }
  }
  /** Loads the messages of a new locale, reports locale and direction changes and syncs the line height and writing mode. */
  private syncLocaleState(changed: PropertyValues): void {
    const host = getBackToTopHost(this);
    const locale = this.effectiveLocale;
    const direction = this.direction;
    if (host.lastLocale !== locale) {
      void host.messages.load(locale).then(() => this.requestUpdate());
      if (host.lastLocale && host.lastLocale !== locale) {
        host.emit('locale-change', {
          locale,
          previous: host.lastLocale,
          direction,
        } satisfies WarBackToTopLocaleChangeDetail);
      }
      host.lastLocale = locale;
    }
    if (host.lastDirection !== direction) {
      host.lastDirection = direction;
      this.setAttribute('data-direction', direction);
    }
    if (changed.has('lineHeight')) {
      if (host.lineHeight > 0)
        this.style.setProperty('--war-back-to-top-line-height', String(this.localizedLineHeight()));
      else this.style.removeProperty('--war-back-to-top-line-height');
    }
    if (changed.has('writingMode')) {
      if (host.writingMode !== 'horizontal-tb')
        this.style.setProperty('--war-back-to-top-writing-mode', host.writingMode);
      else this.style.removeProperty('--war-back-to-top-writing-mode');
    }
  }
  private syncVisualState(): void {
    const host = getBackToTopHost(this);
    const state = host.loading
      ? 'loading'
      : host.disabled
        ? 'disabled'
        : host.sections && host.getAllMatches(host.sections).length === 0
          ? 'empty'
          : this.shown
            ? 'shown'
            : 'hidden';
    this.setAttribute('data-visual-state', state);
  }
  private readonly handlePointerEnter = (): void => {
    const host = getBackToTopHost(this);
    this.setAttribute('data-visual-state', 'hovered');
    host.openTooltip();
  };
  private readonly handlePointerLeave = (): void => {
    const host = getBackToTopHost(this);
    host.closeTooltip();
    this.syncVisualState();
  };
  private readonly handleVisualFocus = (): void => {
    const host = getBackToTopHost(this);
    this.setAttribute('data-visual-state', 'focused');
    if (host.showOnFocus) host.openTooltip();
  };
  private readonly handleVisualBlur = (): void => {
    const host = getBackToTopHost(this);
    host.closeTooltip();
    this.syncVisualState();
  };
  private applyNonce(): void {
    const host = getBackToTopHost(this);
    const declarations = [
      host.edgeOffset ? `--war-back-to-top-edge: ${host.edgeOffset};` : '',
      host.layerValue ? `--war-back-to-top-layer: ${host.layerValue};` : '',
      host.lift ? `--war-back-to-top-lift: ${host.lift}px;` : '',
    ].filter(Boolean);
    if (!host.nonce && declarations.length === 0) {
      host.instanceStyle?.remove();
      host.instanceStyle = undefined;
      return;
    }
    if (!host.instanceStyle) {
      host.instanceStyle = this.ownerDocument.createElement('style');
      host.instanceStyle.dataset.warBackToTopInstance = '';
      if (host.nonce) host.instanceStyle.nonce = host.nonce;
      this.renderRoot.append(host.instanceStyle);
    }
    if (host.nonce) host.instanceStyle.nonce = host.nonce;
    else host.instanceStyle.removeAttribute('nonce');
    host.instanceStyle.textContent = declarations.length
      ? `:host { ${declarations.join(' ')} }`
      : '';
  }
}
