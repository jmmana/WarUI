import { resolveLocale, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { ratingProviderValues } from './rating-config.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupTemplate } from './rating-locale.js';
import { formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { catalog } from './rating-catalog.js';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { getRatingHost } from './rating-host.js';
import { RatingBaseState } from './rating-base-state.js';

/** Locale, direction, messages and catalog loading of the rating. */
export abstract class RatingBaseLocale extends RatingBaseState {
  /** Locale used for strings and numbers (see the `locale` attribute). @exception default-path */
  get resolvedLocale(): string {
    const host = getRatingHost(this);
    const i18nLocale =
      typeof host.i18n?.locale === 'string' ? host.i18n.locale : '';
    return resolveLocale(host.locale, i18nLocale, [
      ratingProviderValues(this).locale ?? '',
      WarUIConfig.get().locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }


  /** Direction the rating flows in: `ltr` or `rtl`. @exception default-path */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const host = getRatingHost(this);
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto' && host.locale)
      return resolveDirection(this.resolvedLocale, 'auto');
    const inherited = closestAttribute(
      this,
      'dir',
      (value) => value === 'ltr' || value === 'rtl',
      false,
    );
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return resolveDirection(this.resolvedLocale, 'auto');
  }


  /** Whether `prefers-reduced-motion` is honoured (own value, config, then true). @exception default-path */
  get resolvedRespectReducedMotion(): boolean {
    const host = getRatingHost(this);
    return (
      host.respectReducedMotion ??
      ratingProviderValues(this).respectReducedMotion ??
      WarUIConfig.get().respectReducedMotion ??
      true
    );
  }


  /** Bumps the stamp so the rating re-renders after a locale change. @exception default-path */
  private readonly handleLocaleChange = (): void => {
    const host = getRatingHost(this);
    host.stamp += 1;
  };


  /** A string of the active locale: `i18n`, `WarUIConfig.i18n`, dictionaries, then English. @exception default-path */
  private message(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const host = getRatingHost(this);
    const locale = this.resolvedLocale;
    const own = (host.i18n as Readonly<Record<string, unknown>> | null)?.[key];
    const provided = ratingProviderValues(this).i18n[key];
    const global = WarUIConfig.get().i18n?.[key];
    const template =
      (typeof own === 'string' && own) ||
      provided ||
      (typeof global === 'string' && global) ||
      lookupTemplate(locale, key);
    return template
      ? formatMessage(template, locale, values)
      : catalog.format(key, locale, values);
  }


  /** Locale-formatted number for readouts; the numeric value is never changed. @exception default-path */
  private num(value: number): string {
    try {
      return formatNumber(value, this.resolvedLocale);
    } catch {
      return String(value);
    }
  }


  /** Loads the message catalog when the locale changed. @exception default-path */
  private syncCatalog(): void {
    const host = getRatingHost(this);
    const locale = this.resolvedLocale;
    if (locale === host.loadedLocale) return;
    host.loadedLocale = locale;
    void catalog.load(locale).then(
      () => {
        if (this.isConnected && host.loadedLocale === locale)
          this.requestUpdate();
      },
      () => {
        // The English text stays available when a language cannot load.
      },
    );
  }
}
