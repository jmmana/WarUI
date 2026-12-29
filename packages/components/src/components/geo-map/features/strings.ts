/* Host texts, missing-translation reports, announcement wording and the
   language and direction of the texts (loaded when one of them is set). */
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { renderMessage } from '@warlockcode/warui-core/i18n/message-render';
import type { MessageValues } from '@warlockcode/warui-core';
import { lookupMessage } from '../../../base/messages.js';
import type { GeoMapHost } from '../geo-map-host.js';
import { getCamera } from '../geo-map-view-info.js';

const reported = new WeakMap<object, Set<string>>();

const getLanguageCode = (tag: string): string =>
  tag.split(/[-_]/)[0]!.toLowerCase();

/** Tells the application once about a text its language does not have. */
function reportMissing(host: GeoMapHost, key: string): void {
  const locale = host.resolvedLocale;
  const report = host.onMissingTranslation;
  if (!report || getLanguageCode(locale) === 'en') return;
  if (registeredMessage(key, locale) !== undefined) return;
  let seen = reported.get(host);
  if (!seen) reported.set(host, (seen = new Set()));
  const id = `${locale} ${key}`;
  if (seen.has(id)) return;
  seen.add(id);
  // Not during a render: the application may set state in answer.
  queueMicrotask(() => report(key, locale));
}

/** A text of the map: the host's own, then the language's, then English. */
export function formatText(
  host: GeoMapHost,
  key: string,
  values: MessageValues = {},
): string {
  const messages = host.a11yMessages;
  if (messages && Object.hasOwn(messages, key))
    return renderMessage(messages[key]!, values, host.resolvedLocale);
  reportMissing(host, key);
  return lookupMessage(key, host.resolvedLocale, values);
}

/** The words of the live region, as the application wants them. */
export function getAnnouncement(host: GeoMapHost): string {
  const { announcement, formatAnnouncement } = host;
  if (!announcement || !formatAnnouncement) return announcement;
  return formatAnnouncement(announcement, {
    locale: host.resolvedLocale,
    camera: getCamera(host),
  });
}

/** `lang` for the texts, when the page is written in another language. */
export function getTextLanguage(host: GeoMapHost): string | undefined {
  const page = (host as unknown as Node).ownerDocument?.documentElement.lang;
  const locale = host.resolvedLocale;
  return page && getLanguageCode(page) === getLanguageCode(locale)
    ? undefined
    : locale;
}

/** Right to left for such a `locale`; otherwise the page decides. */
export function getTextDirection(host: GeoMapHost): 'rtl' | undefined {
  return host.locale && resolveDirection(host.resolvedLocale) === 'rtl'
    ? 'rtl'
    : undefined;
}
