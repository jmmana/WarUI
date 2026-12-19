import { windows } from './window-manager.js';
import type { WarWindowLocaleDetail } from './window-types.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes text for WarWindow. */
export function text(host: WindowHost, key: string): string {
  const value = host.messages[key] ?? host.i18n.message(key);
  if (!host.pseudoLocale) return value;
  const long = value.replace(/[aeiou]/gi, '$&$&');
  return `\u27E6${long}\u27E7`;
}

/** Executes formatNumber for WarWindow. */
export function formatNumber(host: WindowHost, value: number, options = host.numberFormat): string {
  return new Intl.NumberFormat(host.i18n.locale, {
    ...options,
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  }).format(value);
}

/** Executes formatDate for WarWindow. */
export function formatDate(host: WindowHost, date: Date): string {
  return new Intl.DateTimeFormat(host.i18n.locale, {
    ...host.dateFormat,
    ...(host.calendar ? { calendar: host.calendar } : {}),
    ...(host.timeZone ? { timeZone: host.timeZone } : {}),
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  }).format(date);
}

/** Executes length for WarWindow. */
export function length(host: WindowHost, px: number): string {
  if (!host.unit)
    return `${host.formatNumber(px, { maximumFractionDigits: 0 })} px`;
  const value = host.unit === 'inch' ? px / 96 : (px / 96) * 2.54;
  return host.formatNumber(value, {
    style: 'unit',
    unit: host.unit,
    maximumFractionDigits: 1,
  });
}

/** Executes plural for WarWindow. */
export function plural(host: WindowHost, count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>>) {
  if (!forms.other)
    throw new Error('A plural message needs an "other" form.');
  const rule = new Intl.PluralRules(host.i18n.locale).select(count);
  return (forms[rule] ?? forms.other).replace(
    '{count}',
    host.formatNumber(count),
  );
}

/** Executes describe for WarWindow. */
export function describe(host: WindowHost): string {
  const box = host.getBounds();
  const name = host.label || host.heading || host.text('windowLabel');
  const state = host.text(
    `windowState${host.windowState[0]!.toUpperCase()}${host.windowState.slice(1)}`,
  );
  return [
    `\u2068${name}\u2069, ${host.shown ? state : host.text('windowStateClosed')}`,
    `${host.text('windowPosition')} ${host.length(box.x)}, ${host.length(box.y)}`,
    `${host.text('windowSize')} ${host.length(box.width)} \u00D7 ${host.length(box.height)}`,
    host.openedAt
      ? `${host.text('windowOpened')} ${host.formatDate(host.openedAt)}`
      : '',
  ]
    .filter(Boolean)
    .join('. ');
}

/** Executes describeChanges for WarWindow. */
export function describeChanges(host: WindowHost): string {
  const now = host.getState();
  const before = host.baseline;
  host.baseline = now;
  if (!before) return host.describe();
  const parts: string[] = [];
  if (before.windowState !== now.windowState || before.open !== now.open)
    parts.push(host.describe().split('. ')[0]!);
  const dx = now.x - before.x;
  const dy = now.y - before.y;
  if (dx || dy)
    parts.push(
      `${host.text('windowMoved')} ${host.length(dx)}, ${host.length(dy)}`,
    );
  if (before.width !== now.width || before.height !== now.height)
    parts.push(
      `${host.text('windowSize')} ${host.length(now.width)} \u00D7 ${host.length(now.height)}`,
    );
  return parts.join('. ');
}

/** Executes announce for WarWindow. */
export function announce(host: WindowHost, message: string): void {
  if (host.announceLevel === 'off' || !message) return;
  if (!host.spoken.includes(message)) host.spoken.push(message);
  clearTimeout(host.announceTimer);
  host.announceTimer = setTimeout(() => {
    host.announcement = host.spoken.splice(0).join('. ');
    host.requestUpdate();
  }, 150);
}

/** Computes rtl for WarWindow. */
export function rtl(host: WindowHost): boolean {
  const scoped = host.closest('[dir]')?.getAttribute('dir');
  return (
    (scoped === 'rtl' || scoped === 'ltr' ? scoped : host.i18n.direction) ===
    'rtl'
  );
}

/** Executes syncLocale for WarWindow. */
export function syncLocale(host: WindowHost): void {
  const key = `${host.i18n.locale} ${host.rtl ? 'rtl' : 'ltr'}`;
  if (key === host.lastLocale) return;
  const first = !host.lastLocale;
  host.lastLocale = key;
  if (first) return;
  host.applyBounds();
  windows.changed();
  host.emit<WarWindowLocaleDetail>('locale-change', {
    locale: host.i18n.locale,
    direction: host.rtl ? 'rtl' : 'ltr',
  });
}

/** Computes reducedMotion for WarWindow. */
export function reducedMotion(host: WindowHost): boolean {
  if (host.motion !== 'auto') return host.motion === 'reduce';
  return !!host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
}
