import { DATA_LIST_CATALOGS } from './data-list-shared.js';
import { DataListBaseColumnsTransitions } from './data-list-base-columns-transitions.js';
import { getDataListHost } from './data-list-host.js';
import { formatMessage,pseudoLocalize } from './i18n.js';
import type { WarDataList } from './war-data-list.js';

export class DataListBaseDataSource extends DataListBaseColumnsTransitions {
  /** Resolves a message key with fallbacks and formats placeholders and plurals. */
  resolveMessage(key: string, params: Record<string, unknown> = {}): string {
    const host = getDataListHost(this);
    const locale = host.getLocale();
    const resolved = DATA_LIST_CATALOGS.resolve(key, locale, {
      fallbackLocale: host.fallbackLocale,
      overrides: host.messages,
    });
    if (resolved.missing && resolved.locale === undefined) {
      host.event('missingMessage', { key, locale });
      host.missingMessageHandler?.(key, locale);
    }
    let template = resolved.text;
    if (host.pseudoLocale)
      template = pseudoLocalize(
        template,
        host.pseudoLocale === true ? {} : host.pseudoLocale,
      );
    return formatMessage(template, params, locale);
  }
}
