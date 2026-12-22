import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { formatIconButtonNumber, iconButtonLocaleDirection, iconButtonMessages, pseudoLocalize } from './icon-button-i18n.js';
import { joinParts, mergeBurst } from './icon-button-a11y.js';
import { WAR_MIRRORED_ICONS } from './icon-button-constants.js';
import type { IconButtonHost } from './icon-button-host.js';
import type { WarIconButton } from './war-icon-button.js';

/** Computes effectiveLocale for WarIconButton. */
export function effectiveLocale(host: IconButtonHost): string {
  return host.locale || host.localize.locale;
}

/** Executes t for WarIconButton. */
export function t(host: IconButtonHost, key: string, values?: Record<string, string | number>): string {
  const locale = host.effectiveLocale;
  const text = iconButtonMessages.format(key, locale, values);
  return host.pseudoLocale
    ? pseudoLocalize(text, !iconButtonMessages.has(key, locale))
    : text;
}

/** Computes badgeText for WarIconButton. */
export function badgeText(host: IconButtonHost): string {
  const raw = String(host.badge ?? '').trim();
  if (!raw || raw === 'dot') return raw;
  const value = Number(raw);
  if (
    !Number.isFinite(value) ||
    (!host.badgeFormat && !host.numberingSystem && !host.locale)
  )
    return raw;
  return formatIconButtonNumber(value, {
    locale: host.effectiveLocale,
    numberingSystem: host.numberingSystem,
    format: host.badgeFormat,
    currency: host.currency,
    unit: host.unit,
  });
}

/** Executes say for WarIconButton. */
export function say(host: IconButtonHost, text: string): void {
  if (host.verbosity === 'off') return;
  host.burst.push(text);
  host.timer(
    'burst',
    () => {
      host.liveText = mergeBurst(host.burst);
      host.burst = [];
    },
    150,
  );
}

/** Executes describe for WarIconButton. */
export function describe(host: IconButtonHost): string {
  const t = (key: string, values?: Record<string, string | number>): string =>
    host.t(key, values);
  return joinParts([
    String(host.label ?? ''),
    host.toggle &&
      t(host.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed'),
    host.busy && t('iconButtonStateBusy'),
    host.hardDisabled &&
      (String(host.disabledReason ?? '') || t('iconButtonStateDisabled')),
    host.itemPosition && host.itemCount
      ? t('iconButtonPosition', {
          position: host.itemPosition,
          size: host.itemCount,
        })
      : undefined,
    String(host.tooltip ?? ''),
    String(host.description ?? ''),
  ]);
}

/** Executes describeChanges for WarIconButton. */
export function describeChanges(host: IconButtonHost): string {
  const label = String(host.label ?? '');
  const summary = host.changeLog.length
    ? host.t('iconButtonChanges', {
        label,
        changes: host.changeLog.join(', '),
      })
    : host.t('iconButtonNoChanges', { label });
  host.changeLog = [];
  host.emit('icon-button-change-summary', { summary });
  return summary;
}

/** Executes warnWithoutLabel for WarIconButton. @exception default-path */
export function warnWithoutLabel(host: IconButtonHost): void {
  if (!String(host.label ?? '').trim()) {
    devWarn(
      'war-icon-button',
      'requires a label: it is the accessible name of an icon-only button.',
      (host.constructor as unknown as typeof WarIconButton).development || isDevMode(),
    );
  }
}

/** Computes rtl for WarIconButton. @exception default-path */
export function rtl(host: IconButtonHost): boolean {
  const own = host.closest('[dir]')?.getAttribute('dir');
  if (host.pseudoLocale) return true;
  if (own === 'rtl' || own === 'ltr') return own === 'rtl';
  return host.locale
    ? iconButtonLocaleDirection(host.locale) === 'rtl'
    : host.localize.direction === 'rtl';
}

/** Computes mirrored for WarIconButton. @exception default-path */
export function mirrored(host: IconButtonHost): boolean {
  if (host.mirror === 'never' || !host.rtl) return false;
  if (host.mirror === 'always') return true;
  const spec = host.effectiveSpec;
  const base = (spec.split(':').at(-1) ?? '').replace(/-filled$/, '');
  return !spec.startsWith('<') && WAR_MIRRORED_ICONS.has(base);
}
