import { DATA_LIST_CATALOGS } from './data-list-shared.js';
import { WarElement } from '../../base/war-element.js';
import { getDataListHost } from './data-list-host.js';
import { localeDirection } from './i18n.js';
import { WarDataList } from './war-data-list.js';

export class DataListBaseAccessibility extends WarElement {
  /** Switches locale, loading its catalog first when a loader is configured. */
  async setLocale(locale: string): Promise<boolean> {
    const host = getDataListHost(this);
    if (
      host.messageLoader &&
      !DATA_LIST_CATALOGS.has(locale) &&
      !host.loadedLocales.has(locale)
    ) {
      try {
        WarDataList.registerMessages(locale, await host.messageLoader(locale));
        host.loadedLocales.add(locale);
      } catch (error) {
        host.event('localeLoadError', { locale, error });
        return false;
      }
    }
    const previous = host.getLocale();
    host.locale = locale;
    if (host.deriveDirFromLocale)
      this.setAttribute('dir', localeDirection(locale));
    host.event('localeChange', {
      locale,
      previous,
      direction: host.getDirection(),
    });
    if (host.resortOnLocaleChange) {
      host.dirty = true;
      host.forceAll = true;
    }
    this.requestUpdate();
    return true;
  }
}
