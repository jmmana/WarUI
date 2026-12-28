import { formatCurrency, formatNumber, formatRelativeTime } from '@warlockcode/warui-core/i18n/formatters';
// An invalid tab date must still throw: the line stops there and the error is reported.
import { formatRequiredDate as formatDate } from '../../functions/intl/format-required-date.js';
import { formatMessage, type Message } from '@warlockcode/warui-core/i18n/catalog';
import type { Tab } from './tabs-types.js';
import { catalog } from './tabs-constants.js';
import type { TabsHost } from './tabs-host.js';

/** Resolves the locale of the tabs with its calendar and digits. */
export function resolveLocale(host: TabsHost): string {
  const base =
    host.locale ||
    host.closest?.('[lang]')?.getAttribute('lang') ||
    host.ownerDocument?.documentElement.lang ||
    'en';
  const extensions = [
    host.calendar ? `ca-${host.calendar}` : '',
    host.numberingSystem ? `nu-${host.numberingSystem}` : '',
  ].filter(Boolean);
  return extensions.length ? `${base}-u-${extensions.join('-')}` : base;
}

/** Executes pseudo for WarTabs. */
export function pseudo(host: TabsHost, text: string): string {
  if (!host.pseudoLocale) return text;
  const accents: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
  };
  const mapped = text.replace(/[aeiou]/g, (letter) => accents[letter]!);
  return `[${mapped}${'~'.repeat(Math.ceil(text.length / 3))}]`;
}

/** Executes text for WarTabs. */
export function text(host: TabsHost, key: string, values: Record<string, string | number> = {},): string {
  const locale = host.resolvedLocale();
  if (!catalog.has(key, locale))
    void catalog.load(locale).then(() => {
      if (catalog.has(key, locale)) host.requestUpdate();
    });
  const override = host.messages[key];
  try {
    return host.pseudo(
      override === undefined
        ? catalog.format(key, locale, values)
        : formatMessage(override, locale, values),
    );
  } catch (error) {
    host.report('message', error);
    return key;
  }
}

/** Executes setMessages for WarTabs. */
export function setMessages(host: TabsHost, messages: Record<string, Message>): void {
  host.messages = { ...host.messages, ...messages };
}

/** Executes shortLabel for WarTabs. */
export function shortLabel(host: TabsHost, label: string): string {
  const text = host.pseudo(label);
  if (!host.abbreviate) return text;
  const graphemes = Array.from(
    new Intl.Segmenter(host.resolvedLocale()).segment(text),
    (part) => part.segment,
  );
  return graphemes.length > host.abbreviate
    ? `${graphemes.slice(0, host.abbreviate - 1).join('')}…`
    : text;
}

/** Executes meta for WarTabs. */
export function meta(host: TabsHost, tab: Tab): string[] {
  const locale = host.resolvedLocale();
  const parts: string[] = [];
  try {
    if (tab.date !== undefined) {
      const date = new Date(tab.date);
      if (host.relativeDates) {
        const now = host.clock?.() ?? Date.now();
        const days = Math.round((date.getTime() - now) / 86_400_000);
        parts.push(
          formatRelativeTime(days, 'day', locale, { numeric: 'auto' }),
        );
      } else {
        parts.push(
          formatDate(date, locale, {
            ...host.dateFormat,
            ...(host.timeZone ? { timeZone: host.timeZone } : {}),
          }),
        );
      }
    }
    if (tab.amount !== undefined) {
      if (tab.currency)
        parts.push(formatCurrency(tab.amount, tab.currency, locale));
      else if (tab.unit) {
        const unit = (amount: number, name: string) =>
          formatNumber(amount, locale, {
            ...host.numberFormat,
            style: 'unit',
            unit: name,
            maximumFractionDigits: 1,
          });
        const hint =
          host.unitSystem === 'imperial' && tab.unit === 'kilometer'
            ? ` (${unit(tab.amount * 0.621371, 'mile')})`
            : '';
        parts.push(unit(tab.amount, tab.unit) + hint);
      } else parts.push(formatNumber(tab.amount, locale, host.numberFormat));
    }
  } catch (error) {
    host.report('format', error);
  }
  return parts;
}

/** Executes describe for WarTabs. */
export function describe(host: TabsHost): string {
  const tabs = host.tabs().filter((tab) => !tab.hidden);
  const current = tabs.find((tab) => tab.value === host.current());
  const summary = host.text('tabsSummary', {
    total: tabs.length,
    label: current?.label ?? '',
  });
  return `${summary} ${tabs.map((tab) => tab.label).join(', ')}`;
}

/** Executes describeChanges for WarTabs. */
export function describeChanges(host: TabsHost): string {
  return host.lastSummary || host.text('tabsUnchanged');
}

/** Executes say for WarTabs. */
export function say(host: TabsHost, message: string): void {
  if (host.announce) host.live.announce(message);
}
