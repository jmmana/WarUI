import { badgeMessages } from './badge-messages.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { type WarBadgeClock, systemClock } from './reliability.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { PropertyValues } from 'lit';
import { enumOr, WAR_TONES, WAR_APPEARANCES, clamp } from '../../base/variants.js';
import { BADGE_SHAPES, BADGE_SIZES, STATUS_NAMES, BADGE_RIBBONS, BADGE_RIBBON_STYLES, BADGE_OVERLAPS, BADGE_HOSTS, MAX_Z_INDEX, MAX_ELEVATION, MAX_PULSE_COUNT, DEFAULT_PULSE_COUNT, MOTIONS, TEXT_ALTERNATIVES, ANNOUNCE_LEVELS } from './badge-constants.js';
import { parseCustomSize } from './badge-color.js';
import { BADGE_THEMES, BADGE_DENSITIES } from './badge-theme.js';
import { parseOffset } from './badge-storage.js';
import { BADGE_PSEUDO, BADGE_BIDI, BADGE_WRITING_MODES, validLocale } from './badge-locale.js';
import { validateMessage } from '@warlockcode/warui-core/i18n/catalog';
import { getBadgeHost, getBadgeClass } from './badge-host.js';
import { BadgeBaseState } from './badge-base-state.js';

/** Event, timer and locale validation helpers of the badge. */
export abstract class BadgeBaseValidation extends BadgeBaseState {
  /** Emits an event; a throwing host listener is reported but never breaks the badge. */
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const host = getBadgeHost(this);
    if (getBadgeClass(this).testHooks)
      host.log.push({ type: `war-${name}`, at: this.activeClock.now() });
    try {
      return super.emit(name, detail, options);
    } catch (error) {
      const report = (globalThis as { reportError?: (reason: unknown) => void })
        .reportError;
      if (report) report(error);
      else console.error(error);
      return true;
    }
  }
  private emitWarning(message: string): void {
    const host = getBadgeHost(this);
    if (this.diagnosticsOn) host.warnings.push(message);
    devWarn('war-badge', message, getBadgeClass(this).development || isDevMode());
  }
  private get diagnosticsOn(): boolean {
    return getBadgeClass(this).diagnosticsEnabled || isDevMode();
  }
  private get activeClock(): WarBadgeClock {
    const host = getBadgeHost(this);
    return host.clock ?? systemClock;
  }
  private createTimer(
    callback: () => void,
    delay: number,
  ): ReturnType<typeof setTimeout> {
    return this.activeClock.setTimeout(callback, delay) as ReturnType<
      typeof setTimeout
    >;
  }
  private closeTimer(handle: ReturnType<typeof setTimeout> | undefined): void {
    if (handle !== undefined) this.activeClock.clearTimeout(handle);
  }
  /** Looks a message up in the badge catalog; the English text is the fallback. */
  private getCatalogText(
    key: string,
    fallback: string,
    values?: Record<string, string>,
  ): string {
    const host = getBadgeHost(this);
    const locale = resolveLocale(host.language);
    if (locale !== 'en') void badgeMessages.load(locale);
    const text = badgeMessages.format(key, locale, values);
    return text === key ? fallback : text;
  }
  protected override willUpdate(changed: PropertyValues): void {
    this.applyAppearanceRules(changed);
    this.applyOffsetRules(changed);
    this.applyContentRules(changed);
    this.applyLocaleRules(changed);
    this.applyAnnouncementRules(changed);
    getBadgeHost(this).applyInteractionRules(changed);
  }
  /** Validates the variant, shape, size, status, placement and theme properties. */
  private applyAppearanceRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('variant'))
      host.variant = enumOr(host.variant, WAR_TONES, 'neutral');
    if (changed.has('appearance'))
      host.appearance = enumOr(host.appearance, WAR_APPEARANCES, 'filled');
    if (changed.has('shape'))
      host.shape = enumOr(host.shape, BADGE_SHAPES, 'pill');
    if (changed.has('size')) {
      const keyword = enumOr(host.size, BADGE_SIZES, undefined);
      if (keyword) host.size = keyword;
      else if (parseCustomSize(host.size) === undefined) host.size = 'md';
    }
    if (changed.has('status') && host.status !== undefined) {
      const status = enumOr(host.status, STATUS_NAMES, undefined);
      if (status === undefined)
        this.emitWarning(`unknown status "${String(host.status)}" ignored.`);
      host.status = status;
    }
    if (changed.has('ribbon') && host.ribbon !== undefined)
      host.ribbon = enumOr(host.ribbon, BADGE_RIBBONS, undefined);
    if (changed.has('ribbonStyle'))
      host.ribbonStyle = enumOr(
        host.ribbonStyle,
        BADGE_RIBBON_STYLES,
        'ribbon',
      );
    for (const name of ['placement', 'fixed'] as const) {
      const value = getBadgeHost(this)[name];
      if (changed.has(name) && value != null) {
        const valid = enumOr(value, BADGE_RIBBONS, undefined);
        if (valid === undefined)
          this.emitWarning(`invalid ${name} "${String(value)}" ignored.`);
        getBadgeHost(this)[name] = valid;
      }
    }
    if (changed.has('theme') && host.theme != null)
      host.theme = enumOr(host.theme, BADGE_THEMES, 'auto');
    if (changed.has('density') && host.density != null)
      host.density = enumOr(host.density, BADGE_DENSITIES, undefined);
    if (changed.has('overlap'))
      host.overlap = enumOr(host.overlap, BADGE_OVERLAPS, 'rectangular');
    if (changed.has('host'))
      host.host = enumOr(host.host, BADGE_HOSTS, 'interactive');
  }
  /** Validates the offset, z-index, elevation and pulse count properties. */
  private applyOffsetRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    for (const name of ['offsetX', 'offsetY'] as const) {
      const value = getBadgeHost(this)[name];
      if (
        changed.has(name) &&
        value != null &&
        parseOffset(value) === undefined
      ) {
        this.emitWarning(`invalid ${name} "${String(value)}" ignored.`);
        getBadgeHost(this)[name] = undefined;
      }
    }
    if (changed.has('zIndex') && host.zIndex != null) {
      const z = Number(host.zIndex);
      if (!Number.isFinite(z)) {
        this.emitWarning(`invalid z-index "${String(host.zIndex)}" ignored.`);
        host.zIndex = undefined;
      } else host.zIndex = Math.round(clamp(z, 0, MAX_Z_INDEX));
    }
    if (changed.has('elevation'))
      host.elevation = Math.round(
        clamp(Number(host.elevation), 0, MAX_ELEVATION, 0),
      );
    if (changed.has('pulseCount'))
      host.pulseCount = Math.round(
        clamp(Number(host.pulseCount), 1, MAX_PULSE_COUNT, DEFAULT_PULSE_COUNT),
      );
  }
  /** Validates the text, icon, label and motion properties. */
  private applyContentRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('text') || changed.has('icon') || changed.has('label')) {
      host.text = typeof host.text === 'string' ? host.text : '';
      host.icon = typeof host.icon === 'string' ? host.icon : '';
      host.label = typeof host.label === 'string' ? host.label : '';
    }
    if (changed.has('motion'))
      host.motion = enumOr(host.motion, MOTIONS, 'auto');
  }
  /** Validates the text alternative, announcement, tooltip and colour properties. */
  private applyAnnouncementRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('textAlternative'))
      host.textAlternative = enumOr(
        host.textAlternative,
        TEXT_ALTERNATIVES,
        'sr',
      );
    if (changed.has('announceLevel'))
      host.announceLevel = enumOr(
        host.announceLevel,
        ANNOUNCE_LEVELS,
        'concise',
      );
    if (changed.has('tooltip'))
      host.tooltip =
        typeof host.tooltip === 'string' ? host.tooltip.trim() : '';
    if (changed.has('color') && host.color !== undefined && !host.customFill)
      this.emitWarning(`invalid color "${String(host.color)}" ignored.`);
  }
  /** Validates the localisation properties and mirrors `locale` onto `lang`. */
  private applyLocaleRules(changed: PropertyValues): void {
    const host = getBadgeHost(this);
    if (changed.has('pseudoLocale'))
      host.pseudoLocale = enumOr(host.pseudoLocale, BADGE_PSEUDO, 'off');
    if (changed.has('bidi')) host.bidi = enumOr(host.bidi, BADGE_BIDI, 'auto');
    if (changed.has('writingMode'))
      host.writingMode = enumOr(
        host.writingMode,
        BADGE_WRITING_MODES,
        'horizontal-tb',
      );
    for (const name of [
      'numberingSystem',
      'currency',
      'unit',
      'unitSystem',
      'calendar',
      'timeZone',
    ] as const)
      if (changed.has(name) && typeof getBadgeHost(this)[name] !== 'string') getBadgeHost(this)[name] = '';
    if (changed.has('messages'))
      for (const [language, catalog] of Object.entries(host.messages ?? {})) {
        const rejected = host.catalog.register(language, catalog);
        for (const [key, issues] of Object.entries(rejected))
          this.emitWarning(
            `invalid message "${key}" for ${language}: ${issues.join(', ')}.`,
          );
      }
    if (changed.has('messageFormat') && host.messageFormat != null) {
      const issues = validateMessage(host.messageFormat);
      if (issues.length) {
        this.emitWarning(`invalid messageFormat ignored: ${issues.join(', ')}.`);
        host.messageFormat = undefined;
      }
    }
    if (changed.has('locale')) {
      const locale = validLocale(host.locale);
      if (host.locale != null && host.locale !== '' && !locale)
        this.emitWarning(`invalid locale "${String(host.locale)}" ignored.`);
      if (locale) {
        this.setAttribute('lang', locale);
        host.isLangOwned = true;
      } else if (host.isLangOwned) {
        this.removeAttribute('lang');
        host.isLangOwned = false;
      }
      host.i18n.refresh();
    }
  }
}
