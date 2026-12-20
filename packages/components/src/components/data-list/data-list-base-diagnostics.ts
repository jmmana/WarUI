import { DATA_LIST_CATALOGS } from './data-list-shared.js';
import { DataListBaseDataSource } from './data-list-base-data-source.js';
import { getDataListHost } from './data-list-host.js';
import { localeChain } from './i18n.js';
import type { WarDataList } from './war-data-list.js';

export class DataListBaseDiagnostics extends DataListBaseDataSource {
  getI18nDiagnostics(): {
    locale: string;
    direction: 'ltr' | 'rtl';
    chain: string[];
    missing: string[];
  } {
    const host = getDataListHost(this);
    return {
      locale: host.getLocale(),
      direction: host.getDirection(),
      chain: localeChain(host.getLocale(), host.fallbackLocale),
      missing: [...DATA_LIST_CATALOGS.missing],
    };
  }
}
