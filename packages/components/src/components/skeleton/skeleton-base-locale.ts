import { WarUIConfig } from '../../base/war-ui-config.js';
import { resolveLocale, detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { type WarSkeletonStrings, resolveSkeletonStrings, formatLabelCount, hasSkeletonOverride, interpolate } from './skeleton-i18n.js';
import { sanitizeCount, MAX_COUNT } from './skeleton-loading.js';
import { ENGLISH_LOADING, ENGLISH_COMPLETE } from './skeleton-types.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseState } from './skeleton-base-state.js';

/** Locale, direction, strings and labels of the skeleton. */
export abstract class SkeletonBaseLocale extends SkeletonBaseState {
  /** Locale used for the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const host = getSkeletonHost(this);
    const config = WarUIConfig.get();
    return resolveLocale(host.locale, host.i18n?.locale, [
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }


  /** Direction the placeholder layout follows: `ltr` or `rtl`. @exception default-path */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto')
      return (
        detectDirection(this.loadingText) ??
        resolveDirection(this.resolvedLocale, 'auto')
      );
    const inherited = closestAttribute(
      this,
      'dir',
      (value) => value === 'ltr' || value === 'rtl',
      false,
    );
    return inherited === 'rtl' ? 'rtl' : 'ltr';
  }


  /** Built-in strings of the resolved locale with the `i18n` overrides on top. */
  get strings(): WarSkeletonStrings {
    const host = getSkeletonHost(this);
    return resolveSkeletonStrings(
      this.resolvedLocale,
      WarUIConfig.get().i18n,
      host.i18n,
    );
  }


  /** Localized item count used for `{count}` in the labels. */
  get formattedCount(): string {
    const host = getSkeletonHost(this);
    const value = host.labelCount ?? sanitizeCount(host.count, MAX_COUNT);
    return formatLabelCount(value, this.resolvedLocale);
  }


  /** Localized label, run by the default mount. @exception default-path */
  private localizedLabel(
    own: string | undefined,
    key: keyof WarSkeletonStrings,
    english: string,
  ): string {
    const host = getSkeletonHost(this);
    const text = typeof own === 'string' ? own.trim() : '';
    let label: string;
    if (text && text !== english) label = text;
    else if (
      text ||
      key === 'completeLabel' ||
      hasSkeletonOverride(key, WarUIConfig.get().i18n, host.i18n)
    )
      label = this.strings[key];
    else return '';
    return interpolate(label, { count: this.formattedCount });
  }


  /** Text of the loading region label, empty when not set. @exception default-path */
  get loadingText(): string {
    const host = getSkeletonHost(this);
    return this.localizedLabel(
      host.loadingLabel,
      'loadingLabel',
      ENGLISH_LOADING,
    );
  }


  /** Text of the completion announcement in the active locale. */
  get completeText(): string {
    const host = getSkeletonHost(this);
    return this.localizedLabel(
      host.completeLabel,
      'completeLabel',
      ENGLISH_COMPLETE,
    );
  }
}
