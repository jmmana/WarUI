import { html } from 'lit';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { DAY, type WarTimelineItem } from './timeline-core.js';
import { warTimelineLocales, type WarTimelineMessages } from './timeline-messages.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Executes describe for WarTimeline. */
export function describe(host: TimelineHost): string {
  const items = host.visible();
  if (!items.length) return host.text.empty;
  const [from, to] = host.extent(items);
  return host.text.summary
    .replace('{events}', host.plural(items.length))
    .replace('{from}', host.formatDate(from))
    .replace('{to}', host.formatDate(to));
}

/** Executes describeChanges for WarTimeline. */
export function describeChanges(host: TimelineHost): string {
  const before = new Map(
    (host.past.at(-1) ?? host.events ?? []).map((e) => [e.id, e]),
  );
  const after = new Map((host.events ?? []).map((e) => [e.id, e]));
  const t = host.text;
  const out: string[] = [];
  for (const [id, e] of after) {
    const old = before.get(id);
    if (!old) out.push(`${e.title} ${t.added}`);
    else if (JSON.stringify(old) !== JSON.stringify(e))
      out.push(`${e.title} ${old.start !== e.start ? t.moved : t.updated}`);
  }
  for (const [id, e] of before)
    if (!after.has(id)) out.push(`${e.title} ${t.removed}`);
  return out.join(', ');
}

/** Executes announce for WarTimeline. */
export function announce(host: TimelineHost, message: string): void {
  host.announcement = message;
}

/** Computes resolvedLocale for WarTimeline. */
export function resolvedLocale(host: TimelineHost): string {
  return (
    host.locale ||
    WarUIConfig.get().locale ||
    closestAttribute(host, 'lang') ||
    'en'
  );
}

/** Computes text for WarTimeline. */
export function text(host: TimelineHost): WarTimelineMessages {
  const locale = host.resolvedLocale.toLowerCase();
  const text: WarTimelineMessages = {
    ...warTimelineLocales['en']!,
    ...(warTimelineLocales[locale] ??
      warTimelineLocales[locale.split('-')[0]!]),
    ...WarUIConfig.get().i18n,
    ...host.messages,
  };
  if (host.pseudoLocale)
    for (const key of Object.keys(text) as (keyof WarTimelineMessages)[])
      text[key] =
        `[!! ${text[key]!.replace(/[aeiou](?![^{]*\})/g, '$&$&')} !!]`;
  return text;
}

/** Executes setMessages for WarTimeline. */
export function setMessages(host: TimelineHost, messages: Partial<WarTimelineMessages>): void {
  host.messages = { ...host.messages, ...messages };
}

/** Computes tag for WarTimeline. */
export function tag(host: TimelineHost): string {
  const extra = [
    host.calendar ? `ca-${host.calendar}` : '',
    host.numberingSystem ? `nu-${host.numberingSystem}` : '',
  ].filter(Boolean);
  return extra.length
    ? `${host.resolvedLocale}-u-${extra.join('-')}`
    : host.resolvedLocale;
}

/** Executes number for WarTimeline. */
export function number(host: TimelineHost, value: number, options?: Intl.NumberFormatOptions) {
  try {
    return new Intl.NumberFormat(host.tag, options).format(value);
  } catch {
    return String(value);
  }
}

/** Executes plural for WarTimeline. */
export function plural(host: TimelineHost, count: number): string {
  const t = host.text as unknown as Record<string, string>;
  const form = new Intl.PluralRules(host.resolvedLocale).select(count);
  return (t[`events_${form}`] ?? t['events_other']!).replace(
    '{count}',
    host.number(count),
  );
}

/** Executes formatDate for WarTimeline. */
export function formatDate(host: TimelineHost, time: number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },): string {
  const chosen =
    typeof host.dateFormat === 'object' ? host.dateFormat : options;
  try {
    return new Intl.DateTimeFormat(host.tag, {
      ...chosen,
      timeZone: host.timeZone || undefined,
    }).format(time);
  } catch {
    return new Date(time).toISOString().slice(0, 10);
  }
}

/** Executes when for WarTimeline. */
export function when(host: TimelineHost, item: WarTimelineItem): string {
  const t = host.text;
  const start = host.formatDate(item.start);
  const text =
    item.end === undefined
      ? start
      : `${start} – ${item.source.ongoing ? t.ongoing : host.formatDate(item.end)}`;
  if (host.relative) {
    const days = Math.round((item.start - host.time) / DAY);
    return new Intl.RelativeTimeFormat(host.tag, {
      numeric: 'auto',
    }).format(days, 'day');
  }
  return item.source.approximate ? `≈ ${text}` : text;
}

/** Executes amount for WarTimeline. */
export function amount(host: TimelineHost, value: number): string {
  return host.number(
    value,
    host.currency
      ? { style: 'currency', currency: host.currency }
      : host.unit
        ? { style: 'unit', unit: host.unit }
        : undefined,
  );
}

/** Executes iso for WarTimeline. */
export function iso(host: TimelineHost, value: string) {
  return host.isolate ? html`<bdi>${value}</bdi>` : value;
}
