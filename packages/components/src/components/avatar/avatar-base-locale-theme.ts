import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { setLocale, setMessages, formatMessage, formatNumber, formatDate, getSortedLabels, formatAbbreviatedLabel, getTextDirection, formatLastSeen } from './avatar-localization.js';
import { getAvatarHost } from './avatar-host.js';
import { type WarAvatarStateName } from './avatar-theme.js';
import { getStates, getResolvedTheme } from './avatar-appearance.js';
import { AvatarInteractionBase } from './avatar-base-interaction.js';

/** Holds the locale, messages, formatting and theme state of the avatar. */
export class AvatarLocaleThemeBase extends AvatarInteractionBase {
  private isThemeApplied = false;

  private isDensityApplied = false;

  private readonly avatarMessages = new Messages();

  private readonly i18n = new LocalizeController(this, this.avatarMessages);

  /** Changes the locale without resetting avatar state. */
  setLocale(locale: string): void { setLocale(getAvatarHost(this), locale); }

  /** Registers custom message templates for the selected locale. */
  setMessages(messages: Readonly<Record<string, unknown>>, locale = getAvatarHost(this).locale || this.i18n.locale): Record<string, string[]> { return setMessages(getAvatarHost(this), messages, locale); }

  formatMessage(key: string, values: Record<string, string | number> = {}): string { return formatMessage(getAvatarHost(this), key, values); }

  formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string { return formatNumber(getAvatarHost(this), value, options); }

  formatDate(value: string | number | Date, options: Intl.DateTimeFormatOptions = {}): string { return formatDate(getAvatarHost(this), value, options); }

  sortLabels(values: readonly string[]): string[] { return getSortedLabels(getAvatarHost(this), values); }

  abbreviateLabel(value: string, maximum = 24): string { return formatAbbreviatedLabel(getAvatarHost(this), value, maximum); }

  get resolvedTextDirection(): 'ltr' | 'rtl' { return getTextDirection(getAvatarHost(this)); }

  /** Current presentation states in a stable documented order. */
  get states(): readonly WarAvatarStateName[] { return getStates(getAvatarHost(this)); }

  /** Theme selected by the property, nearest themed region, or system preference. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' { return getResolvedTheme(getAvatarHost(this)); }

  /** Formats lastSeen with locale-aware relative time; accepts an explicit clock for deterministic tests. */
  formatLastSeen(now = Date.now()): string { return formatLastSeen(getAvatarHost(this), now); }
}
